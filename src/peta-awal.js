// Opens a pixel world for the demo, a private draft, or a published invitation. The design decides which world.
import { isLive, isPreview } from './load-invitation.js';
import { mulaiPeta } from './peta-halaman.js';
import { getTemplate } from './templates.js';
import { getGuest } from './utils.js';

const DUNIA = { kampung: () => import('./kampung.js'), istana: () => import('./istana.js') };
const baca = async (url, kiriman) => { const response = await fetch(url, kiriman && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(kiriman) }), body = await response.json(); if (!response.ok) throw new Error(body.error || 'Belum terkirim. Coba lagi.'); return body; };

export async function openPeta(data) {
  const template = getTemplate(data.templateId), { dunia } = await DUNIA[template.id](), { tamuContoh } = dunia, rumput = dunia.rias.warna.rumput, base = `/api/invitations/${data.slug}`;
  document.title = `${data.couple.map(person => person.name).join(' & ')} — ${template.name}`;
  document.querySelector('meta[name="theme-color"]').content = rumput;
  // A world has its own look; the shared page styles would only get in the way.
  document.querySelectorAll('link[rel="stylesheet"]').forEach(link => { link.disabled = true; });
  document.querySelector('.skip-link')?.remove();
  document.body.style.cssText = `margin:0;background:${rumput}`;
  await Promise.all(dunia.gaya.map(href => new Promise(done => { const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = href; link.onload = link.onerror = done; document.head.append(link); })));
  const made = await mulaiPeta({
    dunia, wadah: document.querySelector('#app'), data, guest: getGuest(location.search, ''), mode: isLive ? 'live' : isPreview ? 'preview' : 'demo',
    async ambilTamu() {
      if (!isLive) return { tamu: tamuContoh, total: tamuContoh.reduce((sum, item) => sum + item.jumlah, 0) };
      const [map, wishes] = await Promise.all([baca(`${base}/guests`), baca(`${base}/wishes`)]);
      return { total: map.total, tamu: map.guests.map(item => ({ nama: item.name, ucapan: item.message, jumlah: item.guests, jenis: item.figure.kind, warna: item.figure.color })), ucapan: wishes.wishes.map(item => ({ nama: item.name, ucapan: item.message })) };
    },
    async kirim({ name, attendance, guests, message, tampil, jenis, warna, submissionId, website }) {
      if (isLive) await baca(`${base}/rsvp`, { name, attendance, guests, message, submissionId, website, ...(tampil && attendance === 'yes' ? { figure: { kind: jenis, color: warna } } : {}) });
    },
  });
  if (new URLSearchParams(location.search).has('scene')) window[dunia.id] = made; // for the browser tests
  return made;
}
