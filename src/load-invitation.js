import { normalizePortrait } from './portraits.js';
import { invitation } from './invitation.js';
import { escapeHTML } from './utils.js';
import { findTemplate, getTemplate } from './templates.js';
import { HELAT } from './helat.js';
import { buildDefaultDemo } from './demo-defaults.js';

export const route = location.pathname.match(/^\/(u|preview)\/([a-zA-Z0-9-]+)$/);
export const isLive = route?.[1] === 'u';
export const isPreview = route?.[1] === 'preview';
export const isDemo = /^\/demo\/([a-z0-9-]+)$/.test(location.pathname);

// Inside the photo editor this page shows the draft on the screen of the editor, saved or not.
export const studio = (() => {
  try {
    return (isPreview || isDemo) && new URLSearchParams(location.search).has('foto') && window.parent !== window
      ? window.parent.fotoStudio || null
      : null;
  } catch {
    return null;
  }
})();

export async function loadInvitation() {
  let data = structuredClone(invitation);
  if (!route) {
    const templateId = location.pathname.match(/^\/demo\/([a-z0-9-]+)$/)?.[1] || new URLSearchParams(location.search).get('preview');
    const template = templateId === null ? getTemplate() : findTemplate(templateId);
    if (!template) {
      document.querySelector('#app').innerHTML = '<main class="invitation-error"><h1>Desain belum tersedia.</h1><p>Pilih template yang sudah siap digunakan dari katalog Aksara Invitation.</p><a class="button button-primary" href="/#katalog">Kembali ke katalog</a></main>';
      return null;
    }
    if (studio) {
      data = structuredClone(studio.draft());
      data.demo = true;
      data.templateId = template.id;
    } else {
      data = await buildDefaultDemo(template.id);
      try {
        const response = await fetch(`/api/templates/${encodeURIComponent(template.id)}`);
        if (response.ok) {
          const custom = await response.json();
          if (custom?.demo && typeof custom.demo === 'object') {
            data = { ...data, ...custom.demo, demo: true, templateId: template.id };
          }
        }
      } catch {}
    }
  } else if (studio) {
    data = studio.draft();
  } else {
    try {
      const response = await fetch(isLive ? `/api/invitations/${route[2]}` : `/api/editor/invitations/${route[2]}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Undangan belum tersedia.');
      data = isLive ? result : result.draft;
    } catch (error) {
      document.querySelector('#app').innerHTML = `<main class="invitation-error"><h1>Undangan belum tersedia.</h1><p>${escapeHTML(error.message)}</p>${isPreview ? '<a class="button button-primary" href="/masuk">Masuk untuk melihat draft</a>' : ''}</main>`;
      return null;
    }
  }

  data.couple.forEach((person, index) => { person.portrait = normalizePortrait(person.portrait, index); });
  data.sections = { quote: true, couplePhoto: true, countdown: true, calendar: true, map: true, story: true, gallery: true, music: true, rsvp: true, wishes: true, gifts: false, closing: true, ...data.sections };
  data.couplePhoto ??= data.gallery?.[0]?.src || '';
  data.coverPhoto ??= '';
  data.decoration ??= getTemplate(data.templateId).decoration;
  data.accounts ??= [];
  data.music ??= { src: '', volume: 0.4, name: '' };
  // Words of an event stay with a draft when its design changes, but only an event design shows them.
  if (getTemplate(data.templateId).layout === 'acara') data.helat = { ...HELAT, ...data.helat };
  else delete data.helat;
  if (studio) (await import('./foto-langsung.js')).siapkan(data);
  return data;
}
