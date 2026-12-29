// Asks for what the listener needs and keeps it on this VPS: the website with its key, or the GoBiz login.
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { connect, readJSON, report, writeJSON } from './pendengar.mjs';

const lines = createInterface({ input: stdin, output: stdout }), ask = async question => (await lines.question(question)).trim();
async function website() {
  const old = await readJSON('pengaturan.json', {}), typed = await ask(`Alamat situs${old.situs ? ` [${old.situs}]` : ', contoh https://domainmu.com'}: `) || old.situs || '', situs = new URL(typed.includes('://') ? typed : `https://${typed}`);
  if (situs.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(situs.hostname)) throw new Error('Alamat situs harus memakai https.');
  const kunci = await ask('Tempel kunci pendengar dari menu Pesanan → Pengaturan pembayaran: '); if (!/^[\w-]{40,100}$/.test(kunci)) throw new Error('Kuncinya tidak lengkap. Salin ulang dari admin.');
  const settings = { situs: situs.origin, kunci, jeda: old.jeda || 15 };
  await report(settings, {}); await writeJSON('pengaturan.json', settings); console.log('Tersambung ke situs. Pengaturan tersimpan di VPS ini.');
}
async function login() {
  const gobiz = connect(), who = await ask('Email atau nomor HP akun GoBiz: '), sent = await gobiz('/auth/otp', who.includes('@') ? { email: who } : { phone: who }), otpToken = sent.data?.data?.otp_token;
  if (!sent.ok || !otpToken) throw new Error(`GoBiz belum mengirim kode: ${sent.error}`);
  const otp = await ask('Kode OTP yang masuk: '), answer = await gobiz('/auth/verify', { otp, otp_token: otpToken }); if (!answer.ok || !answer.data?.access_token || !answer.data.refresh_token) throw new Error(`Kode belum diterima: ${answer.error}`);
  await writeJSON('gobiz.json', { access_token: answer.data.access_token, refresh_token: answer.data.refresh_token }); console.log('Berhasil masuk. Token hanya disimpan di VPS ini.');
}
try { await (process.argv[2] === 'masuk' ? login() : website()); } catch (error) { console.error(error.message); process.exitCode = 1; } finally { lines.close(); }
