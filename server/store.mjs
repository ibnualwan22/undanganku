import { readFile, mkdir, writeFile, rename, copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { newInvitation, AppError, isEvent } from './schema.mjs';
import { withDefaults } from './members.mjs';
import { CUSTOM, findTemplate } from '../src/templates.js';

export function initialState() {
  const now = new Date().toISOString(), id = randomUUID();
  return withDefaults({ version:1, admin:null, assets:[], invitations:[{id, slug:'contoh-undangan', revision:1, createdAt:now, updatedAt:now, publishedAt:null, draft:newInvitation(id), published:null, responses:[]}] });
}
/** A new invitation the way the office hands it over: the design is chosen, the names and photos are still to come. */
export function blankRecord(templateId, ownerId = null, customerId = null, brief = '') {
  // Work made to order starts on the first design. Whoever makes it chooses the right one once it exists.
  const made = templateId === CUSTOM.id, id = randomUUID(), now = new Date().toISOString(), draft = newInvitation(id, made ? undefined : templateId);
  draft.couple = [{name:'Mempelai Wanita',fullName:'Nama lengkap mempelai wanita',family:''},{name:'Mempelai Pria',fullName:'Nama lengkap mempelai pria',family:''}];
  Object.assign(draft, { gallery:[], couplePhoto:'', story:[] });
  draft.sections.story = false; draft.sections.gallery = Boolean(findTemplate(draft.templateId)?.sheets) || isEvent(draft);
  return { id, slug:`undangan-${id.slice(0,8)}`, revision:1, createdAt:now, updatedAt:now, publishedAt:null, draft, published:null, responses:[], ...(ownerId ? {ownerId} : {}), ...(customerId ? {customerId} : {}), ...(made ? {custom:{brief, eta:'', note:'', price:null}} : {}) };
}
export const isEmptyState = state => !state.admin && !state.assets.length && !state.invitations.length;

export async function createConfiguredStore({directory, env}) {
  if(env.VERCEL && !env.DATABASE_URL?.trim())throw new Error('DATABASE_URL wajib diisi pada Vercel. Penyimpanan JSON lokal hanya untuk server dengan disk persisten.');
  if (!env.DATABASE_URL?.trim()) return createStore(directory);
  const { createPostgresStore } = await import('./postgres-store.mjs');
  const store = await createPostgresStore({env});
  try {
    if (isEmptyState(await store.read())) {
      // An empty destination must not hide invitations already stored locally.
      let hasLocalData = false;
      try { await readFile(join(directory, 'store.json')); hasLocalData = true; }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
      if (hasLocalData) throw new Error('PostgreSQL masih kosong dan data JSON ditemukan. Hentikan server, jalankan npm run db:migrate-json, lalu mulai server kembali.');
      await store.change(state => { if (isEmptyState(state)) Object.assign(state, initialState()); });
    }
    return store;
  } catch (error) { await store.close(); throw error; }
}

export async function createStore(directory) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const path = join(directory,'store.json');
  let state;
  try { state = JSON.parse(await readFile(path,'utf8')); if (state.version !== 1 || !Array.isArray(state.invitations) || !Array.isArray(state.assets)) throw new Error('Format penyimpanan tidak dikenali.'); withDefaults(state); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    state = initialState();
    await writeFile(path,JSON.stringify(state,null,2),{mode:0o600});
  }
  let queue = Promise.resolve();
  return {
    provider: 'json',
    close: async () => { await queue; },
    read: () => structuredClone(state),
    light: () => structuredClone({ members: state.members, settings: state.settings, orders: state.orders, payment: state.payment, promos: state.promos }),
    change: function(mutator) {
      const next = queue.then(async () => {
        const draft = structuredClone(state), result = await mutator(draft);
        const temp = path + '.' + randomUUID() + '.tmp';
        await writeFile(temp,JSON.stringify(draft,null,2),{mode:0o600});
        await copyFile(path,path+'.bak');
        await rename(temp,path); state = draft;
        return result;
      });
      queue = next.catch(() => {}); return next;
    },
  };
}
export function findRecord(state,id) {
  const record = state.invitations.find(item => item.id === id);
  if (!record) throw new AppError('Undangan tidak ditemukan.',404);
  return record;
}
export function checkRevision(record,revision) {
  if (revision !== record.revision) throw new AppError('Undangan sudah berubah di tab lain. Muat ulang sebelum menyimpan agar perubahan tidak tertimpa.',409);
}
