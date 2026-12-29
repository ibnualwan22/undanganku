// "Masuk dengan Google" for buyers: the code flow for websites with a server. Google sends the visitor back with a
// short-lived code, and this server trades it for who that is. Off until both keys are set.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { AppError } from './schema.mjs';
import { byGoogle, customerPrincipal, customerScope } from './customers.mjs';

const COOKIE = 'aksara_google', BACK = /^\/(masuk|pesan\/[a-z0-9-]{1,60}(\?(dari=[a-z0-9-]{1,40})?(&?kode=[A-Z0-9-]{3,20})?)?)$/;
export const googleReady = env => Boolean(env.GOOGLE_CLIENT_ID?.trim() && env.GOOGLE_CLIENT_SECRET?.trim());
const same = (a, b) => { const [x, y] = [a, b].map(value => createHash('sha256').update(String(value)).digest()); return timingSafeEqual(x, y); };
const nonceOf = state => createHash('sha256').update('nonce:' + state).digest('hex');

export function createGoogle({ store, auth, env, throttle, visitor, google = {} }) {
  const { page = 'https://accounts.google.com/o/oauth2/v2/auth', fetcher = fetch } = google;
  const secure = env.APP_ORIGIN?.startsWith('https://'), origin = req => env.APP_ORIGIN || `http://${req.headers.host}`;
  const cookie = (value, age) => `${COOKIE}=${value}; Path=/api/google; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`;
  /** The session cookie is not sent on a journey that began at Google, so the last step has to begin on this site. */
  function land(res, to) {
    const path = to.replaceAll('&', '&amp;');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(`<!doctype html><html lang="id"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta http-equiv="refresh" content="0;url=${path}"/><title>Masuk · Aksara Invitation</title></head><body><p><a href="${path}">Lanjutkan</a></p></body></html>`);
  }
  async function person(req, code, state) {
    const answer = await fetcher('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID.trim(), client_secret: env.GOOGLE_CLIENT_SECRET.trim(), redirect_uri: origin(req) + '/api/google/kembali', grant_type: 'authorization_code' }), signal: AbortSignal.timeout(15000) });
    const data = await answer.json().catch(() => null); if (!answer.ok) throw new Error(`Google: ${/^[a-z_]{1,40}$/.test(data?.error) ? data.error : answer.status}`);
    // The token comes straight from Google over HTTPS, so its signature needs no second check. What it says does.
    const claims = JSON.parse(Buffer.from(String(data.id_token).split('.')[1] || '', 'base64url').toString());
    if (!['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss) || claims.aud !== env.GOOGLE_CLIENT_ID.trim() || !(claims.exp * 1000 > Date.now()) || claims.nonce !== nonceOf(state) || !/^[\w.-]{1,255}$/.test(claims.sub)) throw new Error('Google: token');
    return { sub: claims.sub, email: claims.email_verified === true ? claims.email : '', name: claims.name };
  }
  return async function handle(req, res, url, path, method) {
    if (!['/api/google', '/api/google/kembali'].includes(path)) return false;
    if (!googleReady(env)) throw new AppError('Masuk dengan Google belum tersedia.', 404);
    if (method !== 'GET') throw new AppError('Gunakan GET.', 405);
    throttle(`google:${visitor(req)}`, 30);
    if (path === '/api/google') {
      const back = url.searchParams.get('ke') || '', to = BACK.test(back) ? back : '/masuk', state = randomBytes(24).toString('base64url');
      const ask = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID.trim(), redirect_uri: origin(req) + '/api/google/kembali', response_type: 'code', scope: 'openid email profile', state, nonce: nonceOf(state), prompt: 'select_account' });
      res.writeHead(302, { Location: `${page}?${ask}`, 'Set-Cookie': cookie(`${state}.${Buffer.from(to).toString('base64url')}`, 600), 'Cache-Control': 'no-store' }); res.end(); return true;
    }
    const [state = '', kept = ''] = (req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1) || '').split('.');
    const asked = Buffer.from(kept, 'base64url').toString(), to = BACK.test(asked) ? asked : '/masuk', failed = why => { res.setHeader('Set-Cookie', cookie('', 0)); land(res, `${to}${to.includes('?') ? '&' : '?'}google=${why}`); return true; };
    // Without this check somebody could sign a visitor in to an account that is not theirs.
    if (!state || !same(state, url.searchParams.get('state'))) return failed('ulang');
    const code = url.searchParams.get('code'); if (!code) return failed('batal');
    let customer;
    try { const who = await person(req, code, state); customer = await store.change(current => byGoogle(current, who)); }
    catch (error) { if (error instanceof AppError) return failed(error.status === 403 ? 'nonaktif' : 'penuh'); console.error('Google sign-in failed:', error.message?.startsWith('Google: ') ? error.message : error.name); return failed('gagal'); }
    await auth.login(res, customerScope(customer.id), customerPrincipal(customer));
    res.setHeader('Set-Cookie', [res.getHeader('Set-Cookie'), cookie('', 0)].flat()); land(res, to); return true;
  };
}
