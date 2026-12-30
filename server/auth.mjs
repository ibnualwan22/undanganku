import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import bcrypt from 'bcryptjs';
import { AppError } from './schema.mjs';
const derive = promisify(scrypt);
export async function hashPassword(password, least = 12) {
  if (typeof password !== 'string' || password.length < least || password.length > 200) throw new AppError(`Password harus terdiri dari ${least}–200 karakter.`);
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${(await derive(password,salt,64)).toString('hex')}`;
}
export async function verifyPassword(password,stored) {
  // Member accounts imported from Siakad civitas keep their bcrypt hash,
  // so the same password works in both places.
  if (/^\$2[aby]\$/.test(stored)) return bcrypt.compare(String(password).slice(0,200), stored);
  const [salt,hash] = stored.split(':');
  const actual = await derive(String(password).slice(0,200),salt,64), expected = Buffer.from(hash,'hex');
  return actual.length === expected.length && timingSafeEqual(actual,expected);
}
export function createAuth(secure = false, persistentSessions = null) {
  const sessions = new Map();
  const cookie = (value,maxAge) => `undangan_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
  const tokenHash = token => createHash('sha256').update(token).digest('hex');
  async function session(req) {
    const token = req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith('undangan_session='))?.slice(17);
    if (!/^[a-f0-9]{64}$/.test(token || '')) return null;
    const found = persistentSessions ? await persistentSessions.get(tokenHash(token)) : sessions.get(token);
    if (!found || found.expires < Date.now()) { if (found) sessions.delete(token); return null; }
    return { ...found, token };
  }
  return {
    session,
    async login(res,username,principal={role:'admin'}) {
      for (const [key,value] of sessions) if (value.expires < Date.now()) sessions.delete(key);
      if (sessions.size >= 50) sessions.delete(sessions.keys().next().value);
      const token = randomBytes(32).toString('hex'), csrf = randomBytes(24).toString('hex');
      // Buyers come back for days to finish their invitation; the office signs in again every day.
      const hours=principal.customerId?7*24:12, value={username,csrf,principal,expires:Date.now()+hours*3600_000};
      if(persistentSessions)await persistentSessions.set(tokenHash(token),value);else sessions.set(token,value);
      res.setHeader('Set-Cookie',cookie(token,hours*3600)); return {username,csrf,...principal};
    },
    async require(req, mutation = false) {
      const current = await session(req);
      if (!current) throw new AppError('Silakan masuk kembali.',401);
      if (mutation && req.headers['x-csrf-token'] !== current.csrf) throw new AppError('Sesi formulir tidak valid. Muat ulang halaman.',403);
      return current;
    },
    async logout(req,res) { const current = await session(req); if (current) {if(persistentSessions)await persistentSessions.delete(tokenHash(current.token));else sessions.delete(current.token);} res.setHeader('Set-Cookie',cookie('',0)); },
  };
}
