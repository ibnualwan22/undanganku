// Opens the pixel village for the demo, a private draft, or a published invitation.
import { tamuContoh } from './kampung-contoh.js';
import { mulaiKampung } from './kampung.js';
import { isLive, isPreview } from './load-invitation.js';
import { getTemplate } from './templates.js';
import { getGuest } from './utils.js';

const baca = async (url, kiriman) => { const response = await fetch(url, kiriman && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(kiriman) }), body = await response.json(); if (!response.ok) throw new Error(body.error || 'Belum terkirim. Coba lagi.'); return body; };

export async function openKampung(data) {
  const template = getTemplate(data.templateId), base = `/api/invitations/${data.slug}`;
  document.title = `${data.couple.map(person => person.name).join(' & ')} — ${template.name}`;
  document.querySelector('meta[name="theme-color"]').content = '#4c6a28';
  // The village has its own look; the shared page styles would only get in the way.
  document.querySelectorAll('link[rel="stylesheet"]').forEach(link => { link.disabled = true; });
  document.querySelector('.skip-link')?.remove();
  document.body.style.cssText = 'margin:0;background:#4c6a28';
  await new Promise(done => { const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = '/src/kampung.css'; link.onload = link.onerror = done; document.head.append(link); });
  const made = await mulaiKampung({
    wadah: document.querySelector('#app'), data, guest: getGuest(location.search, ''), mode: isLive ? 'live' : isPreview ? 'preview' : 'demo',
    async ambilTamu() {
      if (!isLive) return { tamu: tamuContoh, total: tamuContoh.reduce((sum, item) => sum + item.jumlah, 0) };
      const [map, wishes] = await Promise.all([baca(`${base}/guests`), baca(`${base}/wishes`)]);
      return { total: map.total, tamu: map.guests.map(item => ({ nama: item.name, ucapan: item.message, jumlah: item.guests, jenis: item.figure.kind, warna: item.figure.color })), ucapan: wishes.wishes.map(item => ({ nama: item.name, ucapan: item.message })) };
    },
    async kirim({ name, attendance, guests, message, tampil, jenis, warna, submissionId, website }) {
      if (isLive) await baca(`${base}/rsvp`, { name, attendance, guests, message, submissionId, website, ...(tampil && attendance === 'yes' ? { figure: { kind: jenis, color: warna } } : {}) });
    },
  });
  if (new URLSearchParams(location.search).has('scene')) window.kampung = made; // for the browser tests
  return made;
}
