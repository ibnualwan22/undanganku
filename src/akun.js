// What the order page and the login page share about the buyer's account.
import { escapeHTML as e } from './utils.js';

const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
/** Google does not show its sign-in page inside the browsers of Instagram, TikTok and the like. */
export const insideApp = (agent = navigator.userAgent) => /Instagram|FBA[NV]|FB_IAB|musical_ly|TikTok|Bytedance|\bLine\/|; wv\)/i.test(agent);
export const googleButton = (back, label) => insideApp() ? '<p class="google-lain">Mau memakai akun Google? Buka halaman ini di Chrome atau Safari.</p>' : `<a class="google" href="/api/google?ke=${encodeURIComponent(back)}">${G}${label}</a>`;
const answers = { batal: 'Masuk dengan Google dibatalkan.', ulang: 'Halaman Google tadi sudah kedaluwarsa. Coba sekali lagi.', nonaktif: 'Akun ini dinonaktifkan. Hubungi penjualmu lewat WhatsApp.', penuh: 'Pendaftaran sedang penuh. Silakan pesan lewat WhatsApp.', gagal: 'Google belum bisa dihubungi. Coba lagi, atau pakai username dan password.' };
/** Why the visitor came back from Google without being signed in. Said once: a reload starts clean. */
export function googleAnswer() {
  const url = new URL(location.href), why = url.searchParams.get('google'); if (!why) return '';
  url.searchParams.delete('google'); history.replaceState(null, '', url); return answers[why] || answers.gagal;
}
export const phoneText = phone => phone.replace(/^62/, '0').replace(/(\d{4})(\d{4})(\d+)/, '$1-$2-$3');
export const who = account => `<b>${e(account.name || account.email || account.username)}</b>${account.phone ? `, ${phoneText(account.phone)}` : ''}`;
