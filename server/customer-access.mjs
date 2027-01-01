import { randomBytes } from 'node:crypto';
import { hashPassword } from './auth.mjs';
import { AppError, isEvent } from './schema.mjs';
import { checkMember, makeBuyerUsername } from './members.mjs';
import { buyerInfo, checkCustomer, customerScope } from './customers.mjs';
import { workInfo } from './custom.mjs';
import { hiddenDesigns } from './shop.mjs';

export async function issueAccess(previous, state = null, nameHint = '') {
  const legacy = previous?.username && /^aksara-[a-f0-9]+$/i.test(previous.username);
  const keep = previous?.username && !(legacy && nameHint && state);
  const username = keep ? previous.username : makeBuyerUsername(state, nameHint);
  const password = randomBytes(18).toString('base64url');
  return { access: { username, password: await hashPassword(password), version: (previous?.version || 0) + 1, enabled: true, createdAt: previous?.createdAt || new Date().toISOString() }, credentials: { username, password } };
}
export function accessInfo(access) {
  return access ? { username: access.username, enabled: access.enabled, createdAt: access.createdAt } : null;
}
export function editorRecord(record, customer = false, state = null, role = customer ? 'customer' : 'admin') {
  // What a member earns or owes is not the couple's business; admin billing stays admin-only.
  const { access, responses, ownerId = null, fee = null, customerId = null, custom = null, billing = null, ...safe } = record;
  const order = !customer && state ? state.orders.find(item => item.invitationId === record.id && item.status === 'lunas') : null;
  return {
    ...safe,
    responseCount: responses.length,
    ...(customer ? {} : {
      ...(custom ? { custom: workInfo(state, record) } : {}),
      ...(ownerId ? { hidden: hiddenDesigns(state) } : {}),
      ...(role === 'admin' && !ownerId ? { billing: billing || null, orderPaid: order ? order.price : null } : {}),
      access: accessInfo(access),
      ownerId,
      fee,
      buyer: customerId && state ? buyerInfo(state, record) : null,
    }),
  };
}
/** A session is only as good as the account behind it: ended, renewed or switched-off accounts lose it at once. */
export function checkPrincipal(state,principal) {
  if(principal.role==='member'){checkMember(state,principal);return;}
  if(principal.role!=='customer')return;
  if(principal.customerId){checkCustomer(state,principal);return;}
  const access=state.invitations.find(item=>item.id===principal.invitationId)?.access;
  if(!access?.enabled || access.version!==principal.accessVersion || access.username!==principal.username)throw new AppError('Akses telah diperbarui atau dinonaktifkan. Silakan hubungi Aksara Invitation.',401);
}
/** Whoever ordered alone also fills in the names alone, until guests have seen them: one payment is one wedding. */
export function checkLocked(record,input,own=false) {
  if(own&&!record.publishedAt){if(input.draft?.templateId!==record.draft.templateId)throw new AppError('Desain mengikuti yang kamu pesan. Untuk menggantinya, hubungi penjualmu.',403);return;}
  if(input.slug!==record.slug || input.draft?.templateId!==record.draft.templateId || !Array.isArray(input.draft?.couple) || input.draft.couple.length!==2 || (isEvent(record.draft)?['atas','nama','bawah'].some(key=>record.draft.helat[key]!==input.draft.helat?.[key]):record.draft.couple.some((person,i)=>person.name!==input.draft.couple[i]?.name || person.fullName!==input.draft.couple[i]?.fullName)))throw new AppError(own?`Nama ${isEvent(record.draft)?'acara':'mempelai'}, desain, dan tautan tidak bisa diubah lagi setelah terbit. Untuk mengoreksinya, hubungi penjualmu.`:`Nama ${isEvent(record.draft)?'acara':'mempelai'}, desain, dan tautan undangan hanya dapat diubah oleh admin.`,403);
}
/** Files a member uploaded carry this mark instead of an invitation, because one member keeps several. */
export const memberScope=id=>`anggota:${id}`;
export function allowedAssets(state,record,principal) {
  if(principal.role==='admin')return state.assets;
  const urls=new Set(),scope=principal.role==='member'?memberScope(principal.memberId):principal.customerId?customerScope(principal.customerId):record.id;
  for(const draft of [record.draft,record.published].filter(Boolean)){
    [draft.coverPhoto,draft.couplePhoto,draft.decoration,draft.music?.src,...(draft.couple||[]).map(person=>person.portrait?.src),...(draft.gallery||[]).map(photo=>photo.src),...(draft.story||[]).map(item=>item.photo),...(draft.accounts||[]).map(account=>account.qr)].filter(Boolean).forEach(url=>urls.add(url));
  }
  return state.assets.filter(asset=>asset.invitationId===record.id || asset.invitationId===scope || urls.has(asset.url));
}
