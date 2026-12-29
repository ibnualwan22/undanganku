// Reads the incoming payments of your own GoPay Merchant account and reports the new ones to the website, which
// finds the order that belongs to each amount. Runs on the VPS, next to GoMerch, and opens no port.
// Adapted from runner.example.js in github.com/rfxvsl-lab/gopay-listener, which its author gives away freely.
// Changed: the website matches the payments, any price works, late payments count, and a lost login is reported.
import { readFile, rename, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const MINUTE = 60_000, HOUR = 60 * MINUTE;
export const DATA = process.env.DATA_PENDENGAR || '/var/lib/aksara-gopay';
export const LOGIN_OVER = 'Login GoBiz berakhir. Jalankan "sudo aksara-gopay masuk" di VPS.';
export const readJSON = async (name, otherwise) => { try { return JSON.parse(await readFile(`${DATA}/${name}`, 'utf8')); } catch (error) { if (error.code === 'ENOENT') return otherwise; throw error; } };
/** Written beside the old file first, so a power cut never leaves half a file. Only this user may read it. */
export const writeJSON = async (name, value) => { const path = `${DATA}/${name}`; await writeFile(path + '.tmp', JSON.stringify(value, null, 1), { mode: 0o600 }); await rename(path + '.tmp', path); };

export function connect({ gomerch = process.env.GOMERCH || 'http://127.0.0.1:3015', accessKey = process.env.ACCESS_KEY } = {}) {
  return async (path, body) => {
    const answer = await fetch(gomerch + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-access-key': accessKey || '' }, body: JSON.stringify(body), signal: AbortSignal.timeout(45_000) });
    const data = await answer.json().catch(() => null);
    return { ok: answer.ok && data?.success !== false, status: answer.status, data: data?.data, error: data?.error || `HTTP ${answer.status}` };
  };
}
export async function report({ situs, kunci }, body) {
  const answer = await fetch(`${situs}/api/pendengar`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${kunci}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(30_000) });
  const data = await answer.json().catch(() => null);
  if (!answer.ok) throw Object.assign(new Error(data?.error || `HTTP ${answer.status}`), { status: answer.status });
  return data.results || [];
}
/** GoBiz counts in hundredths of a rupiah. Everything but the reference, the amount and the time stays here. */
export function tidy(hits) {
  return hits.map(hit => ({ ref: String(hit.reference_id || hit.id || `${hit.time}:${hit.amount}`), amount: Number(hit.amount) / 100, time: hit.time })).filter(line => Number.isSafeInteger(line.amount) && line.amount > 0 && Number.isFinite(Date.parse(line.time)));
}

export function createListener({ settings, gobiz, tokens, seen = {}, loadTokens = async () => tokens, saveTokens, saveSeen, send = report, log = console.log, now = Date.now }) {
  let lastFull = 0, lastWord = 0, told = '', failing = 0, issue = '';
  async function history() {
    const full = now() - lastFull > HOUR, startTime = new Date(now() - (full ? 25 : 3) * HOUR).toISOString();
    const ask = () => gobiz('/api/history', { token: tokens.access_token, startTime }); let answer = await ask();
    if (answer.status === 401) {
      // "cek" may have renewed the login meanwhile. A refresh token works once, so the newest one is on disk.
      const kept = await loadTokens(); if (kept.access_token !== tokens.access_token) { tokens = { ...kept }; answer = await ask(); }
    }
    if (answer.status === 401) {
      const renewed = await gobiz('/auth/refresh/token', { refresh_token: tokens.refresh_token });
      if (!renewed.ok || !renewed.data?.access_token) {
        // Refused is something else than unreachable: only a refusal needs somebody to log in again.
        if ([400, 401].includes(renewed.status)) { issue = LOGIN_OVER; throw new Error(issue); }
        throw new Error(`Token belum bisa diperbarui: ${renewed.error}`);
      }
      tokens.access_token = renewed.data.access_token; if (renewed.data.refresh_token) tokens.refresh_token = renewed.data.refresh_token;
      await saveTokens(tokens); log('Token GoBiz diperbarui.');
      answer = await ask();
    }
    if (!answer.ok || !Array.isArray(answer.data?.hits)) throw new Error(`Riwayat GoBiz belum terbaca: ${answer.error}`);
    if (full) lastFull = now();
    return tidy(answer.data.hits);
  }
  /** One round. Returns how long to wait before the next. */
  return async function round() {
    let fresh = [];
    try { fresh = (await history()).filter(line => !(line.ref in seen)); failing = 0; issue = ''; }
    catch (error) { failing++; log(error.message); if (!issue && failing >= 20) issue = 'GoBiz tidak bisa dihubungi dari VPS.'; }
    if (fresh.length || issue !== told || now() - lastWord > 25 * MINUTE) {
      try {
        // Oldest first, so the log reads in the order in which people paid.
        fresh.sort((a, b) => Date.parse(a.time) - Date.parse(b.time)); const lines = fresh.slice(0, 200), results = await send(settings, { mutasi: lines, masalah: issue });
        lastWord = now(); told = issue;
        for (const line of lines) seen[line.ref] = Date.parse(line.time);
        for (const [ref, at] of Object.entries(seen)) if (now() - at > 72 * HOUR) delete seen[ref];
        if (lines.length) await saveSeen(seen);
        for (const [i, result] of results.entries()) if (result.code) log(`Rp${lines[i].amount} → ${result.code} ${result.result}`);
        const other = results.filter(result => !result.code).length; if (other) log(`${other} pembayaran lain, bukan dari web.`);
      } catch (error) { failing++; log(error.status === 401 ? 'Situs menolak kuncinya. Jalankan "sudo aksara-gopay atur" dengan kunci yang baru.' : `Situs belum bisa dihubungi: ${error.message}`); }
    }
    // Every failure doubles the wait, up to five minutes: knocking harder does not help.
    return Math.min(5 * MINUTE, settings.jeda * 1000 * 2 ** Math.min(failing, 6));
  };
}

async function main(command) {
  const settings = await readJSON('pengaturan.json'), tokens = await readJSON('gobiz.json');
  if (!settings) throw new Error('Situsnya belum diatur. Jalankan "sudo aksara-gopay atur" dulu.');
  if (!tokens) throw new Error('Belum masuk ke GoBiz. Jalankan "sudo aksara-gopay masuk" dulu.');
  const gobiz = connect();
  if (command === 'cek') { // looks, but sends no payments to the website
    let lines; const look = createListener({ settings, gobiz, tokens, saveTokens: value => writeJSON('gobiz.json', value), saveSeen: async () => {}, send: async (_, { mutasi, masalah }) => { if (masalah) throw new Error(masalah); lines = mutasi; return []; } });
    await look(); if (!lines) { process.exitCode = 1; return; }
    console.log(`GoBiz terbaca: ${lines.length} pembayaran masuk dalam 25 jam terakhir.`); for (const line of lines.slice(-3)) console.log(`  ${new Date(line.time).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB  Rp${line.amount.toLocaleString('id-ID')}`);
    await report(settings, {}); console.log(`Situs terhubung: ${settings.situs}`); return;
  }
  const round = createListener({ settings, gobiz, tokens, seen: await readJSON('terkirim.json', {}), loadTokens: () => readJSON('gobiz.json', tokens), saveTokens: value => writeJSON('gobiz.json', value), saveSeen: value => writeJSON('terkirim.json', value) });
  console.log(`Mendengarkan pembayaran untuk ${settings.situs}, setiap ${settings.jeda} detik.`);
  for (;;) await new Promise(done => round().then(wait => setTimeout(done, wait)));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv[2]).catch(error => { console.error(error.message); process.exitCode = 1; });
