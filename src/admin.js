// The office: one page for the admin, the members and the couples. The menu decides what each of them sees.
// The address follows the page (#/harga, #/undangan/ID/foto), so Back, reload and bookmarks work.
import { banks, bankField, bankLogo } from './banks.js';
import { escapeHTML as e, formatDate } from './utils.js';
import { uploadError } from './upload-errors.js';
import { createGuestLinkTool } from './guest-links.js';
import { availableTemplates, CUSTOM, exclusiveTemplates, findOffer, findTemplate, getTemplate, decorationForTemplate, sebutan } from './templates.js';
import { contoh as contohAcara } from './satu-kain-contoh.js';
import { waktuHelat } from './helat.js';
import { brideChoice } from './bride-choice.js';
import { isFrame } from './photobox-bingkai.js';
import { ADAT } from './lamiang-adat.js';
import { isFramed, normalizePortrait, recropPortraits } from './portraits.js';
import { createOffice } from './admin-kantor.js';
import { chatLink, createBuyerPages, loginExtras, progressPage } from './admin-pembeli.js';
import { phoneText } from './akun.js';
import { createPhotoEditor } from './foto-editor.js';
import { icon } from './admin-ikon.js';
import { angka, hargaDasar, rupiah } from './harga.js';
import { cover, templatePicker } from './template-picker.js';

const state={session:null,records:[],record:null,members:[],users:[],tab:'couple',page:{},templateMode:false,dirty:false,busy:false,uploading:false};
const isCustomer=()=>state.session?.role==='customer',isMember=()=>state.session?.role==='member',isAdmin=()=>state.session?.role==='admin';
// Buyers who ordered on the site have an account that can hold several invitations. Older logins belong to exactly one.
const hasAccount=()=>Boolean(state.session?.account),identityLocked=()=>isCustomer()&&(!hasAccount()||Boolean(state.record.publishedAt));
const editorPath=path=>isCustomer()?path.replace('/api/admin/','/api/editor/'):path;
const customerEntry=/^\/(masuk|akun)\/?$/.test(location.pathname);
const root=document.querySelector('#admin-root');
// The parts of the editor: id, name in the address, label, icon.
const parts=[['catalogCard','katalog','Kartu katalog','tag'],['work','pengerjaan','Pengerjaan','receipt'],['couple','pasangan','Pasangan & teks','heart'],['events','acara','Acara & peta','calendar'],['photos','foto','Foto','image'],['music','musik','Musik','music'],['story','cerita','Cerita cinta','book'],['gifts','hadiah','Rekening','gift'],['sections','bagian','Bagian yang tampil','sliders'],['sampleWishes','ucapan','Ucapan contoh','chat'],['guests','tamu','Link tamu','link'],['responses','respons','RSVP & ucapan','chat'],['access','akses','Akses pembeli','lock']];
// An invitation to an event has no couple, no gifts and no replies, and two parts carry another name.
const isEvent=d=>getTemplate(d?.templateId).layout==='acara',eventParts={couple:['Nama & teks','book'],events:['Waktu & tempat','calendar']},notForEvents=['story','gifts','responses','sampleWishes'];
const tabsNow=()=>{
  const event=isEvent(state.record?.draft);
  if(state.templateMode){
    return parts.filter(([id])=>!['work','guests','responses','access'].includes(id)&&(!event||!notForEvents.includes(id))).map(([id,slug,label,symbol])=>event&&eventParts[id]?[id,slug,...eventParts[id]]:[id,slug,label,symbol]);
  }
  return parts.filter(([id])=>!['catalogCard','sampleWishes'].includes(id)&&(id==='access'?!isCustomer():id==='work'?state.record?.custom:!event||!notForEvents.includes(id))).map(([id,slug,label,symbol])=>event&&eventParts[id]?[id,slug,...eventParts[id]]:[id,slug,label,symbol]);
};
/** Made to order and not handed over yet: the buyer sees the progress instead of the invitation. */
const inWork=record=>Boolean(record.custom&&!record.publishedAt),firstTab=()=>state.templateMode?'catalogCard':inWork(state.record)?'work':'couple';
const menus={
  admin:[['beranda','Beranda','home'],['undangan','Undangan','grid'],['pesanan','Pesanan','receipt'],['katalog','Katalog','tag'],['user','User','people'],['setoran','Bagi hasil','coins']],
  member:[['beranda','Beranda','home'],['pesanan','Pesanan','receipt'],['undangan','Undangan','grid'],['harga-saya','Harga saya','tag'],['setoran','Bagi hasil','coins']],
  customer:[['beranda','Beranda','home'],['undanganku','Undanganku','grid'],['akunku','Akun','people']],
};
const sectionInfo=[['quote','Kata pembuka','Kutipan dan kalimat pembuka undangan.'],['couplePhoto','Foto pasangan','Foto utama pada bagian profil mempelai.'],['countdown','Hitung mundur','Menghitung waktu menuju tanggal pernikahan.'],['calendar','Simpan kalender','Tombol untuk menyimpan jadwal acara.'],['map','Peta lokasi','Menampilkan peta embed di dalam undangan.'],['story','Cerita cinta','Perjalanan dan momen penting pasangan.'],['gallery','Galeri foto','Koleksi foto yang dapat diperbesar.'],['music','Musik latar','Musik otomatis dengan tombol melayang untuk jeda/putar.'],['rsvp','Konfirmasi kehadiran','Formulir kehadiran dan jumlah tamu.'],['wishes','Ucapan & doa','Tamu menulis pesan; tayangkan setelah kamu setujui.'],['gifts','Hadiah digital','Rekening dan QR yang kamu tambahkan.'],['closing','Penutup','Ucapan terima kasih di akhir undangan.']];
// What only one design has, and can therefore only be switched off there. They are on unless the couple says no.
const ownSections={'sungai-nil':['hieroglyphs','Nama dalam hieroglif','Nama panggilan ditulis menurut bunyinya di sampul, profil, dan penutup.'],'rwa-bhineda':['leak','Leak','Topeng leak di sampul dan hitung mundur, berhadapan dengan barong. Tanpa leak, barong tampil sendiri.'],lamiang:['rites','Urutan adat','Daftar tahap adat di bawah acara pertama. Isinya diatur di Acara & peta.'],'gerbang-bulan':['xi','Lambang 囍','Tanda kebahagiaan ganda di atas ayat atau doa pembuka. Tanpa lambang ini, gambar gerbang bulan yang tampil.']};
const eventSections=[['countdown','Hitung mundur','Menghitung waktu menuju acara.'],['calendar','Simpan tanggal','Tombol untuk menyimpan jadwal ke kalender.'],['map','Lihat lokasi','Tombol yang membuka Google Maps.'],['gallery','Foto','Bingkai dengan foto yang bergantian.'],['music','Musik latar','Musik dengan tombol untuk jeda atau putar.'],['closing','Penutup','Kain yang penuh dan kembang api di akhir undangan.']];
const sectionsFor=d=>isEvent(d)?eventSections:ownSections[d.templateId]?[...sectionInfo,ownSections[d.templateId]]:sectionInfo;
let toastTimer;
function toast(message,error=false){const el=document.querySelector('#admin-toast');el.textContent=message;el.className=`studio-toast visible${error?' error':''}`;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),6000);}
const guestLinks=createGuestLinkTool({icon,notify:toast});
async function api(path,method='GET',body){
  const response=await fetch(editorPath(path),{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(state.session?.csrf?{'X-CSRF-Token':state.session.csrf}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const result=await response.json().catch(()=>{throw new Error(`API mengembalikan respons tidak valid (HTTP ${response.status}). Periksa route /api dan log deployment.`);});
  if(!response.ok){if(response.status===401&&state.session?.authenticated)toast('Sesi berakhir. Buka kembali halaman login untuk masuk. Draft yang belum disimpan tetap ada di halaman ini.',true);throw new Error(result.error||'Permintaan belum berhasil.');}
  return result;
}
const unnamed=/^(Nama lengkap m|M)empelai (wanita|pria)$/i,blank=/^Mempelai Wanita & Mempelai Pria$/,called=names=>blank.test(names)?'Belum diberi nama':names;
const bothNamed=()=>isEvent(state.record.draft)?Boolean(state.record.draft.helat.nama.trim()):state.record.draft.couple.every(person=>person.name.trim()&&!unnamed.test(person.name));
const names=record=>called(sebutan(record.draft));
const get=path=>path.split('.').reduce((value,key)=>value?.[key],state.record.draft);
function set(path,value){const parts=path.split('.');let target=state.record.draft;for(const key of parts.slice(0,-1))target=target[key];target[parts.at(-1)]=value;}
function markDirty(){state.dirty=true;const el=document.querySelector('#save-state');if(el){el.textContent='Belum disimpan';el.classList.add('unsaved');}}
function canLeave(){if(state.busy||state.uploading){toast('Tunggu proses penyimpanan atau upload selesai.');return false;}return !(state.dirty||office.unsaved())||confirm('Ada perubahan yang belum disimpan. Tinggalkan perubahan ini?');}
const dateValue=value=>String(value||'').slice(0,16);
function localToISO(value){return value?value+':00'+({'Asia/Jakarta':'+07:00','Asia/Makassar':'+08:00','Asia/Jayapura':'+09:00'}[state.record.draft.timeZone]||'+07:00'):'';}
function field(label,path,{type='text',hint='',max=200,required=false,rows=3,arabic=false}={}){
  const identity=/^(couple\.[01]\.(name|fullName)|helat\.(atas|nama|bawah))$/.test(path),locked=identity&&identityLocked();
  let value=get(path)??(path==='rites'?ADAT:''),example='';const id='f-'+path.replaceAll('.','-');
  // The names a new invitation starts with are examples. A buyer sees them as such instead of having to erase them.
  if(identity&&hasAccount()&&!locked&&unnamed.test(value)){example=value;value='';}
  return `<div class="studio-field"><label for="${id}">${e(label)}${required?' <span>*</span>':''}</label>${type==='textarea'?`<textarea id="${id}" data-field="${path}" rows="${rows}" maxlength="${max}">${e(value)}</textarea>`:`<input id="${id}" data-field="${path}" type="${type}" value="${e(type==='datetime-local'?dateValue(value):value)}" maxlength="${max}" ${example?`placeholder="${e(example)}"`:''} ${arabic?'lang="ar" dir="rtl" class="arabic-input"':''} ${required?'required':''} ${locked?'readonly aria-describedby="identity-lock-note"':''}/>`}${hint?`<small>${e(hint)}</small>`:''}</div>`;
}
const heading=(title,description)=>`<div class="pane-heading"><h2 tabindex="-1">${title}</h2><p>${description}</p></div>`;
const sectionNote=key=>get('sections.'+key)?'':`<div class="section-status">Bagian ini sedang disembunyikan di undangan. Isinya tetap tersimpan.<button type="button" class="text-button" data-show-section="${key}">Tampilkan</button></div>`;
function uploadBox(path,label,kind='image',hint='JPG, PNG, atau WebP · maksimal 10 MB'){
  const value=get(path);
  return `<div class="upload-field"><div class="upload-heading"><label>${e(label)}</label>${value?`<button type="button" class="icon-button danger" data-remove-media="${path}" aria-label="Hapus ${e(label)}">${icon('trash')}</button>`:''}</div><label class="upload-box ${value?'has-media':''}">${value&&kind==='image'?`<img src="${e(value)}" alt="${e(label)}"/>`:`<span class="upload-symbol">${icon(kind==='audio'?'music':'image')}</span>`}<span><strong>${value?'Ganti file':'Pilih file dari perangkat'}</strong><small>${e(hint)}</small></span><span class="upload-arrow">${icon('upload')}</span><input type="file" data-upload="${path}" data-kind="${kind}" accept="${kind==='image'?'image/jpeg,image/png,image/webp':'.mp3,.wav,.ogg'}" aria-label="Upload ${e(label)}"/></label>${value&&kind==='audio'?`<audio controls preload="metadata" src="${e(value)}"></audio>`:''}</div>`;
}

// ---- the frame around every page: the menu stays, only the page beside it changes
const logo='<svg class="logo" viewBox="0 -80.8 311.74 115.07" aria-hidden="true"><use href="/assets/logo.svg#logo"/></svg>';
function account(){
  const {role,username,name}=state.session,who=role==='member'||hasAccount()?name||'Akunmu':role==='admin'?username:'Undangan pribadi';
  const seller=hasAccount()?(state.mine?.invitations.find(item=>item.id===state.record?.id)||[...(state.mine?.invitations||[]),...(state.mine?.orders||[])][0])?.seller:null;
  return `<div class="sidebar-account"><div><strong>${e(who)}</strong><span>${{admin:'Pengelola',member:'Anggota',customer:hasAccount()?'Akun pembeli':'Akun pasangan'}[role]}</span></div>${role==='admin'?`<button class="sidebar-item" data-go="media">${icon('cloud')}Penyimpanan</button>`:role==='customer'?`<a class="sidebar-item" href="${e(chatLink(seller,'saya butuh bantuan untuk undangan saya.'))}" target="_blank" rel="noopener">${icon('chat')}Bantuan</a>`:''}<button class="sidebar-item" data-action="logout">${icon('exit')}Keluar</button></div>`;
}
function shell(content,active='',tabs=''){
  const kind=tabs?(state.templateMode?'template':'editor'):'kantor',{role}=state.session,due=state.due||0;let frame=root.querySelector('.studio-shell');
  const navItems=isCustomer()&&!hasAccount()?[['beranda','Beranda','home'],[`undangan/${state.session.invitationId}`,'Edit undangan','heart']]:menus[role];
  const backButton=state.templateMode?`<button class="back-link" data-go="katalog">${icon('back')}Kembali ke katalog</button>`:hasAccount()?`<button class="back-link" data-go="undanganku">${icon('back')}Undanganku</button>`:isCustomer()?`<button class="back-link" data-go="beranda">${icon('back')}Beranda</button>`:`<button class="back-link" data-action="list">${icon('back')}Semua undangan</button>`;
  if(frame?.dataset.jenis!==kind||frame.dataset.peran!==role){
    root.innerHTML=`<div class="studio-shell${tabs?' di-editor':''}" data-jenis="${kind}" data-peran="${role}"><aside class="studio-sidebar"><a class="studio-brand" href="${role==='customer'?'/':'/admin'}" aria-label="Aksara Invitation">${logo}</a>${tabs?`${backButton}${tabs}`:`<nav class="menu" aria-label="Menu utama">${navItems.map(([id,label,symbol])=>`<button class="sidebar-item" data-go="${id}">${icon(symbol)}${label}</button>`).join('')}</nav>`}${account()}</aside><main class="studio-main"></main></div>`;
    frame=root.querySelector('.studio-shell');
  }
  frame.querySelectorAll('[data-go]').forEach(item=>{const on=item.dataset.go===active;item.classList.toggle('active',on);if(on)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');});
  for(const [name,count,label] of [['setoran',due,'belum beres'],['pesanan',state.todo||0,'perlu dikerjakan']]){const item=frame.querySelector(`.menu [data-go=${name}]`);if(!item)continue;item.querySelector('small')?.remove();if(count)item.insertAdjacentHTML('beforeend',`<small aria-label="${count} ${label}">${count}</small>`);}
  frame.querySelector('.studio-main').innerHTML=content;
}
function renderLogin(session){
  guestLinks.reset();
  const setup=!session.initialized && !customerEntry,more=setup?{above:'',below:'',fault:''}:loginExtras(session.google);
  root.innerHTML=`<main class="auth-layout"><div class="auth-art"><a class="studio-brand" style="color:inherit;padding:0" href="/" aria-label="Aksara Invitation">${logo}</a><div class="auth-covers" aria-hidden="true">${['priangan','truntum','suntiang'].map(id=>`<img src="${cover(id)}" alt=""/>`).join('')}</div><p>Undangan pernikahan digital, dipersembahkan oleh Kabinet Aksara.</p></div><div class="auth-form-wrap"><h1>${setup?'Buat akun pengelola':'Masuk'}</h1><p>${setup?'Akun pertama untuk mengatur undangan, harga, dan anggota.':'Untuk mengisi undanganmu, atau mengelola pesanan.'}</p>${setup&&!session.setupAllowed?'<div class="inline-error">Akun pertama perlu dibuat dari komputer server atau dengan ADMIN_PASSWORD di .env.</div>':`${more.above}<form id="auth-form" data-setup="${setup}"><div class="studio-field"><label for="auth-user">Username</label><input id="auth-user" name="username" value="${setup?'admin':''}" autocomplete="username" autocapitalize="none" required minlength="3" maxlength="40" pattern="[a-zA-Z0-9_.\\-]+"/></div><div class="studio-field"><label for="auth-password">Password</label><input id="auth-password" name="password" type="password" autocomplete="${setup?'new-password':'current-password'}" required ${setup?'minlength="12"':''} maxlength="200"/>${setup?'<small>Minimal 12 karakter.</small>':''}</div><p class="inline-error" id="auth-error" role="alert">${e(more.fault)}</p><button class="studio-button primary" type="submit">${setup?'Buat akun':'Masuk'}</button></form>${more.below}`}<a class="auth-back" href="/">${icon('back')}Halaman depan</a></div></main>`;
}

// ---- all invitations
const feeBadge=fee=>!fee?'':fee.payout?`<span class="badge ${fee.payout.paidAt?'published':'due'}">${rupiah(fee.payout.amount)} ${fee.payout.paidAt?'sudah':'belum'} ditransfer</span>`:fee.amount==null?'<span class="badge">Harga belum diatur</span>':fee.paidAt?'<span class="badge published">Sudah disetor</span>':`<span class="badge due">${rupiah(fee.amount)} belum disetor</span>`;
const billingBadge=record=>{
  if(!isAdmin()||record.ownerId)return '';
  if(record.order?.status==='lunas')return `<span class="badge published">Web · ${rupiah(record.order.price)}</span>`;
  const b=record.billing; if(!b)return '';
  if(b.free)return '<span class="badge off">Gratis</span>';
  if(b.paidAt)return `<span class="badge published">${rupiah(b.amount||0)} lunas</span>`;
  if(b.amount)return `<span class="badge due">${rupiah(b.amount)} belum lunas</span>`;
  return '';
};
const statusBadge=status=>({published:'<span class="badge published">Terbit</span>',proses:'<span class="badge">Sedang dikerjakan</span>'}[status]||'<span class="badge">Draft</span>');
const quickActions=record=>!isAdmin()?'':`<div class="row-actions">${record.status==='published'?`<button type="button" class="studio-button secondary row-btn" data-quick-unpublish="${record.id}">Batalkan terbit</button>`:''}<button type="button" class="studio-button secondary danger row-btn" data-quick-delete="${record.id}" data-nama="${e(called(record.names))}">${icon('trash')}Hapus</button></div>`;
const rowOf=record=>`<article class="invitation-row${isAdmin()?' has-actions':''}" data-search="${e(`${called(record.names)} ${record.order?.buyer.name||''} ${record.order?.code||''} ${record.buyerName||''} ${record.buyerUsername||''}`.toLowerCase())}" data-status="${record.status}" data-owner="${e(record.ownerId||'')}"><img src="${e(cover((findOffer(record.templateId)||getTemplate()).id,state.settings))}" alt="" loading="lazy"/><div><h2><button data-edit="${record.id}">${e(called(record.names))}</button></h2><p>${e((findOffer(record.templateId)||getTemplate()).name)}${record.status==='proses'?'':` · ${e(formatDate(record.date))}`}</p>${record.order?`<p>Pesanan ${e(record.order.buyer.name)} · ${record.order.code}</p>`:''}${record.buyerUsername?`<p>Pembeli: ${record.buyerName?`${e(record.buyerName)} · `:''}<b>@${e(record.buyerUsername)}</b></p>`:''}${record.owner?`<p>Anggota: ${e(record.owner)}</p>`:''}</div><div class="row-status">${statusBadge(record.status)}${feeBadge(record.fee)}${billingBadge(record)}</div><div class="row-response"><b>${record.responses}</b> respons</div>${quickActions(record)}</article>`;
const rows=records=>records.length?`<div class="invitation-list">${records.map(rowOf).join('')}</div>`:'';
const listState={status:'',owner:'',text:''};
function renderList(){
  const {records}=state,count=status=>records.filter(record=>record.status===status).length,owners=[...new Map(records.filter(record=>record.owner).map(record=>[record.ownerId,record.owner]))];
  shell(`<div class="workspace"><div class="workspace-heading"><div><h1>Undangan</h1><p>${isMember()?'Semua undangan yang kamu kerjakan.':'Semua undangan, milikmu dan milik anggota.'}</p></div><button class="studio-button primary" data-action="new">${icon('plus')}Buat undangan</button></div>
    <div class="list-tools"><div class="chips" role="group" aria-label="Saring menurut status">${[['','Semua',records.length],['draft','Draft',count('draft')],...(count('proses')||listState.status==='proses'?[['proses','Dikerjakan',count('proses')]]:[]),['published','Terbit',count('published')]].map(([id,label,count])=>`<button type="button" data-status-filter="${id}" aria-pressed="${listState.status===id}">${label}<small>${count}</small></button>`).join('')}</div>${owners.length?`<select id="owner-filter" aria-label="Saring menurut pemilik"><option value="">Semua pemilik</option><option value="-" ${listState.owner==='-'?'selected':''}>Milik pengelola</option>${owners.map(([id,name])=>`<option value="${e(id)}" ${listState.owner===id?'selected':''}>${e(name)}</option>`).join('')}</select>`:''}<label class="search-box"><span class="sr-only">Cari nama pasangan atau acara</span><input id="search-invitations" placeholder="Cari nama pasangan" type="search" value="${e(listState.text)}"/></label></div>
    ${rows(records)||'<p class="studio-empty">Belum ada undangan. Buat yang pertama dari tombol di atas.</p>'}<p id="search-empty" class="studio-empty" hidden>Tidak ada undangan yang cocok.</p></div>`,'undangan');
  filterList();
}
function filterList(){
  const {status,owner,text}=listState;let found=0;
  root.querySelectorAll('.invitation-row').forEach(row=>{row.hidden=!((!status||row.dataset.status===status)&&(!owner||(owner==='-'?!row.dataset.owner:row.dataset.owner===owner))&&row.dataset.search.includes(text.toLowerCase()));if(!row.hidden)found++;});
  const list=root.querySelector('.invitation-list');if(list)list.hidden=!found;document.querySelector('#search-empty').hidden=found>0||!state.records.length;
  root.querySelectorAll('[data-status-filter]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.statusFilter===status));
}

// ---- the editor
const editorTabs=()=>`<nav class="editor-tabs" aria-label="Bagian undangan">${tabsNow().map(([id,,label,symbol])=>`${id==='catalogCard'?'<p>Tampilan katalog</p>':id===(state.record.custom?'work':'couple')?`<p>${state.templateMode?'Isi contoh template':state.record.custom?'Undangan custom':'Isi undangan'}</p>`:id==='couple'&&!state.templateMode?'<p>Isi undangan</p>':id==='guests'?'<p>Tamu dan akses</p>':''}<button type="button" data-tab="${id}">${icon(symbol)}${label}</button>`).join('')}</nav>`;
const photoEditor=createPhotoEditor({root,icon,notify:toast,draft:()=>state.record.draft,recordId:()=>state.record.id,changed:markDirty,send:uploadFile,uploading,field,uploadBox,storage:()=>state.session.storage,previewPath:id=>state.templateMode?`/demo/${id}`:`/preview/${id}`});
function uploading(value){state.uploading=value;const fieldset=document.querySelector('#editor-fieldset');if(fieldset)fieldset.disabled=value;}
function renderEditor(){
  const previewSrc=state.templateMode?`/demo/${state.record.id}?v=${Date.now()}`:`/preview/${state.record.id}`;
  const previewNote=state.templateMode?'Pratinjau /demo terakhir yang disimpan':'Draft terakhir yang disimpan';
  shell(`<div class="editor-workspace"><header class="editor-heading"></header><div class="mobile-editor-tools hanya-hp"></div><div class="editor-columns"><div class="editor-form-column"><form id="editor-form"><fieldset id="editor-fieldset"><div id="editor-pane"></div></fieldset></form><div class="editor-bottom"></div></div><aside class="preview-column" aria-label="Pratinjau"><div class="phone-frame"><iframe title="Pratinjau undangan tersimpan" src="${previewSrc}" id="invitation-preview"></iframe></div><p class="preview-caption">${previewNote}</p><button type="button" class="studio-button secondary preview-refresh" data-action="${state.templateMode?'save-template':'preview'}">Simpan dan lihat hasilnya</button><div id="editor-links"></div></aside></div></div>`,'',editorTabs());
  renderStatus();renderPane();
}
/** What saving and publishing change around the form, without touching the form itself. */
function renderStatus(){
  const {record}=state;
  if(state.templateMode){
    const meta=record.templateMeta, demoLink=`/demo/${e(record.id)}`;
    root.querySelector('.editor-heading').innerHTML=`<div><h1 id="editor-title">Template · ${e(meta.name)}</h1><p><span class="badge ${meta.customized?'published':''}">${meta.customized?'Sudah disesuaikan':'Bawaan asli'}</span><span id="save-state" class="${state.dirty?'unsaved':''}">${state.dirty?'Belum disimpan':'Semua perubahan tersimpan'}</span></p></div><div class="editor-actions"><button type="button" class="studio-button secondary danger" data-action="reset-template-demo">Reset ke default</button><button type="button" class="studio-button primary" data-action="save-template">Simpan template</button></div>`;
    root.querySelector('.mobile-editor-tools').innerHTML=`<a class="text-button" href="${demoLink}" target="_blank" rel="noopener">${icon('external')}Buka /demo/${e(record.id)}</a>`;
    root.querySelector('#editor-links').innerHTML=`<div class="published-link" style="margin-top:18px;text-align:left"><span>Halaman contoh katalog</span><a href="${demoLink}" target="_blank" rel="noopener">${demoLink}</a></div>`;
    return;
  }
  const live=record.published,link=`/u/${e(record.slug)}`;
  root.querySelector('.editor-heading').innerHTML=`<div><h1 id="editor-title">${e(names(record))}</h1><p><span class="badge ${live?'published':''}">${live?'Terbit':inWork(record)?'Sedang dikerjakan':'Draft'}</span><span id="editor-template-name">${e(getTemplate(record.draft.templateId).name)}</span><span id="save-state" class="${state.dirty?'unsaved':''}">${state.dirty?'Belum disimpan':'Semua perubahan tersimpan'}</span></p></div><div class="editor-actions"><button class="studio-button secondary" data-action="save">Simpan</button>${isMember()&&inWork(record)?'':`<button class="studio-button primary" data-action="publish">${live?'Perbarui terbitan':'Terbitkan'}</button>`}</div>`;
  root.querySelector('.mobile-editor-tools').innerHTML=`<a class="text-button" href="/preview/${record.id}" target="_blank" rel="noopener">${icon('eye')}Lihat draft</a>${live?`<a class="text-button" href="${link}" target="_blank" rel="noopener">${icon('external')}Buka undangan</a><button type="button" class="text-button" data-action="copy-link">${icon('copy')}Salin tautan</button><button type="button" class="text-button danger" data-action="unpublish">Batalkan terbit</button>`:''}`;
  root.querySelector('#editor-links').innerHTML=live?`<div class="published-link" style="margin-top:18px;text-align:left"><span>Tautan untuk tamu</span><a href="${link}" target="_blank" rel="noopener">${link}</a><div><button class="text-button" data-action="copy-link">${icon('copy')}Salin</button><button class="text-button danger" data-action="unpublish">Batalkan terbit</button></div></div>`:'';
}
function renderPane({focus=false}={}){
  const d=state.record.draft,pane=document.querySelector('#editor-pane'),list=tabsNow(),at=list.findIndex(([id])=>id===state.tab),next=list[at+1];
  d.couple.forEach((person,index)=>{person.portrait=normalizePortrait(person.portrait,index,isFramed(getTemplate(d.templateId).layout));});
  root.querySelectorAll('.editor-tabs button').forEach(button=>{const on=button.dataset.tab===state.tab;button.classList.toggle('active',on);button.setAttribute('aria-current',on?'page':'false');});
  const bar=root.querySelector('.editor-tabs'),now=bar.querySelector('.active');if(bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:now.offsetLeft-(bar.clientWidth-now.offsetWidth)/2,behavior:'instant'});
  root.querySelector('.editor-workspace').dataset.tab=state.tab;
  root.querySelector('.editor-bottom').innerHTML=next?`<button type="button" class="studio-button secondary" data-tab="${next[0]}">Lanjut: ${next[2]} ${icon('arrow')}</button>`:'';
  if(state.tab!=='photos')photoEditor.leave();
  if(state.tab==='guests')guestLinks.mount(pane,state.record);
  else if(state.tab==='photos')photoEditor.mount(pane);
  else pane.innerHTML=panes[state.tab](d);
  if(state.tab==='responses')loadResponses();
  if(focus)pane.querySelector('h2')?.focus({preventScroll:true});
}
const card=(title,content)=>`<section class="form-section"><h3>${title}</h3>${content}</section>`;
/** Admin-only manual billing card (Berbayar + Lunas or Gratis) for admin-owned invitations without a web QRIS payment. */
function billingCard(d){
  if(!isAdmin()||state.templateMode||state.record.ownerId||state.record.orderPaid||state.record.custom?.paid)return '';
  const b=state.record.billing||{free:false,amount:null,paidAt:null};
  const fallbackPrice=state.settings?hargaDasar(state.settings,state.record.custom?CUSTOM.id:d.templateId):null;
  const shownVal=b.amount!=null&&b.amount>0?new Intl.NumberFormat('id-ID').format(b.amount):'';
  return card('Pembayaran undangan (khusus pengelola)',`
    <fieldset class="jenis"><legend>Jenis undangan</legend>
      <label><input type="radio" name="billing-mode" value="paid" ${b.free?'':'checked'}/>Berbayar</label>
      <label><input type="radio" name="billing-mode" value="free" ${b.free?'checked':''}/>Gratis</label>
    </fieldset>
    ${b.free?'<p class="muted" style="margin-bottom:18px">Undangan ditandai <b>Gratis</b> (Rp0). Tidak menambah grafik pemasukan admin.</p>':`
      <div class="studio-field"><label for="billing-amount">Nominal dibayar pembeli</label><div class="uang"><span aria-hidden="true">Rp</span><input id="billing-amount" data-billing-amount inputmode="numeric" autocomplete="off" value="${shownVal}" placeholder="${fallbackPrice?new Intl.NumberFormat('id-ID').format(fallbackPrice):'Contoh: 199.000'}"/></div><small>Jika dibayar lewat WhatsApp / tunai, isi nominal lalu tandai lunas agar masuk ke grafik bulanan admin.</small></div>
      <label class="toggle-row" style="padding:0 0 18px;border:0"><span><strong>Sudah dibayar (Lunas)</strong><small>${b.paidAt?`Ditandai lunas pada ${e(new Date(b.paidAt).toLocaleDateString('id-ID'))}. Masuk ke uang yang sudah kamu dapat.`:'Aktifkan setelah pembayaran benar-benar diterima.'}</small></span><span class="toggle"><input type="checkbox" id="billing-paid" data-billing-paid ${b.paidAt?'checked':''}/><span></span></span></label>
    `}`);
}
/** Which design it is and where guests find it: the same for a wedding and an event. */
const designCard=d=>{if(state.templateMode)return '';const customWork=Boolean(state.record.custom)&&!isCustomer(),choices=customWork?[...availableTemplates,...exclusiveTemplates]:[...availableTemplates,...(isMember()||isCustomer()?exclusiveTemplates.filter(({id})=>id===d.templateId):exclusiveTemplates)].filter(template=>template.id===d.templateId||!isMember()||!state.record.hidden.includes(template.id));return `${card('Desain dan tautan',`<div class="studio-field"><label for="invitation-template">Desain undangan</label><select id="invitation-template" ${isCustomer()?'disabled':''}>${choices.map(template=>`<option value="${template.id}" ${getTemplate(d.templateId).id===template.id?'selected':''}>${e(template.name)}${template.status==='khusus'?' (khusus)':''}</option>`).join('')}</select><small>${isCustomer()?'Desain mengikuti yang kamu pesan.':customWork?'Pilih desain dari katalog atau desain khusus. Mengganti desain tidak menghapus isi undangan.':'Mengganti desain tidak menghapus isi undangan.'}</small></div><div class="studio-field"><label for="invitation-slug">Tautan undangan</label><div class="slug-input"><span>/u/</span><input id="invitation-slug" value="${e(state.record.slug)}" ${state.record.publishedAt||identityLocked()?'readonly':''} maxlength="80"/></div><span id="slug-idea">${slugIdea()}</span><small>${identityLocked()?'Tautannya sama untuk semua tamu.':state.record.publishedAt?'Tautan tidak bisa diganti karena pernah diterbitkan.':'Huruf kecil, angka, dan tanda hubung. Contoh: nadine-arga.'}</small></div>`)}`;};
const eventPane=d=>`${heading('Nama & teks','Semua kata di undangan ini. Kosongkan yang tidak dipakai.')}${identityLocked()?`<div class="helper-note" id="identity-lock-note">${icon('lock')}<p>Nama acara, desain, dan tautan sudah ditetapkan. Hubungi yang memberimu akses kalau ada yang perlu dikoreksi.</p></div>`:''}
    ${card('Nama acara',`${field('Baris atas','helat.atas',{max:60,hint:'Jenis acaranya, misalnya Muwadda’ah.'})}${field('Nama utama','helat.nama',{required:true,max:40,hint:'Kalau diisi Anfa’, yang tampil adalah logonya.'})}${field('Baris bawah','helat.bawah',{max:60})}`)}
    ${card('Judul dan artinya',`<div class="form-grid">${field('Judul, bagian pertama','helat.judul.0',{required:true,max:60})}${field('Judul, bagian kedua','helat.judul.1',{max:60})}</div>${field('Arti judul','helat.makna',{type:'textarea',max:400,hint:'Tampil di bawah bulan, di atas pohon.'})}`)}
    ${card('Cerita',`${field('Kalimat pertama di bawah foto','helat.kalimat.0',{type:'textarea',max:400,rows:2})}${field('Kalimat kedua di bawah foto','helat.kalimat.1',{type:'textarea',max:400,rows:2})}${field('Kalimat di atas jalan kain','helat.jejak',{type:'textarea',max:400,rows:4})}`)}
    ${card('Turut mengundang',`${d.helat.undang.map((_,i)=>`<div class="repeat-card"><div class="repeat-header"><span>Pihak ${i+1}</span><button type="button" class="icon-button danger" data-remove="helat.undang:${i}" aria-label="Hapus pihak ${i+1}">${icon('trash')}</button></div>${field('Nama',`helat.undang.${i}.nama`,{required:true,max:80})}${field('Keterangan',`helat.undang.${i}.ket`,{max:160})}</div>`).join('')}<div class="aksi-bawah"><button type="button" class="studio-button secondary" data-add="helat.undang">${icon('plus')}Tambah pihak</button></div>`)}
    ${card('Tamu',`${field('Sapaan di sampul','helat.sapaan',{max:60})}${field('Sebutan kalau nama tamu tidak diisi','defaultGuest',{max:100})}`)}
    ${billingCard(d)}
    ${designCard(d)}`;
const spoken=d=>{try{const at=waktuHelat(d.events[0].start,d.timeZone);return `Di undangan tertulis: ${at.hari}, ${at.tanggal} ${at.bulan} ${at.tahun}, pukul ${at.jam}.`;}catch{return '';}};
const eventTimePane=d=>`${heading('Waktu & tempat','Kapan dan di mana acaranya. Angka besar di undangan mengikuti tanggal ini.')}
    ${card('Waktu',`<div class="form-grid">${field('Mulai','events.0.start',{type:'datetime-local',required:true})}${field('Selesai','events.0.end',{type:'datetime-local',required:true})}</div><p class="muted" id="event-spoken" style="margin-bottom:18px">${e(spoken(d))} Acara yang mulai pukul 18.00 ke atas otomatis ditulis dengan malam hari berikutnya.</p><div class="studio-field"><label for="timezone">Zona waktu</label><select id="timezone" data-field="timeZone">${[['Asia/Jakarta','WIB · Indonesia Barat'],['Asia/Makassar','WITA · Indonesia Tengah'],['Asia/Jayapura','WIT · Indonesia Timur']].map(([value,label])=>`<option value="${value}" ${d.timeZone===value?'selected':''}>${label}</option>`).join('')}</select></div>`)}
    ${card('Tempat',`${field('Nama tempat','events.0.venue',{required:true})}${field('Alamat lengkap','events.0.address',{type:'textarea',max:500,rows:2})}${field('Sifat acara','helat.sifat',{max:60,hint:'Tertulis di bawah hari dan jam, misalnya Exclusive Outdoor.'})}${field('Tautan atau kata pencarian Google Maps','events.0.mapQuery',{max:500,hint:'Tempel tautan dari tombol Bagikan di Google Maps. Kalau kosong, dicari dari nama tempat dan alamat.'})}`)}`;
const panes={
  catalogCard:()=>{
    const meta=state.record.templateMeta, shownCover=meta.cover||meta.defaultCover;
    return `${heading('Kartu katalog','Atur gambar thumbnail dan deskripsi singkat desain ini di halaman depan katalog. Isi contoh undangannya bisa diubah dari tab lainnya.')}
      ${card('Thumbnail katalog',`
        <div class="tpl-cover-wrap">
          <img class="tpl-cover-preview" src="${e(shownCover)}" alt="Thumbnail ${e(meta.name)}"/>
          <div class="tpl-cover-controls">
            <p><span class="badge ${meta.cover?'published':''}">${meta.cover?'Memakai thumbnail pilihanmu':'Memakai gambar default bawaan'}</span></p>
            <label class="upload-box" style="margin-top:12px"><span class="upload-symbol">${icon('image')}</span><span><strong>${meta.cover?'Ganti thumbnail':'Unggah thumbnail baru'}</strong><small>JPG, PNG, atau WebP (rasio 3:4 disarankan) · maks 10 MB</small></span><span class="upload-arrow">${icon('upload')}</span><input type="file" data-upload="templateMeta.cover" data-kind="image" accept="image/jpeg,image/png,image/webp" aria-label="Upload thumbnail katalog"/></label>
            <div class="aksi-bawah" style="margin-top:12px"><button type="button" class="studio-button secondary" data-action="reset-template-cover" ${meta.cover?'':'disabled'}>Pakai gambar default</button></div>
          </div>
        </div>
        <div id="upload-progress" class="upload-progress" role="status"></div>
      `)}
      ${card('Deskripsi di kartu katalog',`<div class="studio-field"><label for="tpl-short">Kalimat singkat</label><input id="tpl-short" data-tpl-short maxlength="160" value="${e(meta.short)}" placeholder="${e(meta.defaultShort)}"/><small>Kosongkan untuk memakai kalimat bawaan: “${e(meta.defaultShort)}”.</small></div>`)}`;
  },
  work:()=>{const {brief,eta,note,price,paid,code}=state.record.custom,waiting=inWork(state.record);return `${heading('Pengerjaan',waiting?'Undangan custom. Pembelinya baru bisa membuka undangan ini setelah diterbitkan pertama kali; sebelumnya ia melihat statusnya saja.':'Undangan custom yang sudah diserahkan ke pembelinya.')}
    ${card('Permintaan pembeli',`<div class="studio-field"><label for="work-brief">Cerita dan keinginannya</label><textarea id="work-brief" data-work="brief" rows="7" maxlength="3000">${e(brief)}</textarea><small>${code?`Ditulis pembeli saat memesan (${code}).`:'Catat hasil obrolan WhatsApp di sini.'} Pembeli bisa membacanya.</small></div>`)}
    ${designCard(state.record.draft)}
    ${card('Kabar untuk pembeli',`<div class="studio-field"><label for="work-eta">Perkiraan selesai (boleh kosong)</label><input type="date" id="work-eta" data-work="eta" value="${e(eta)}"/></div><div class="studio-field"><label for="work-note">Catatan (boleh kosong)</label><textarea id="work-note" data-work="note" rows="3" maxlength="600" placeholder="Contoh: Sketsa sampulnya sudah jadi, minggu ini kami lanjut ke galeri.">${e(note)}</textarea><small>Tampil di halaman status pembeli setelah kamu simpan.</small></div>`)}
    ${card('Harga',paid!=null?`<p>Dibayar di web <b>${rupiah(paid)}</b>.</p>`:isMember()?`<p>${price?`Disepakati <b>${rupiah(price)}</b>.`:'Ditentukan pengelola.'}</p>`:`<div class="studio-field"><label for="work-price">Harga yang disepakati</label><div class="uang"><span aria-hidden="true">Rp</span><input id="work-price" data-work="price" inputmode="numeric" autocomplete="off" value="${price==null?'':new Intl.NumberFormat('id-ID').format(price)}"/></div><small>Hanya terlihat olehmu${state.record.ownerId?' dan anggotanya. Bagi hasil anggota dihitung dari sini':''}. Kosong berarti mengikuti harga Custom di katalog.</small></div>`)}
    ${billingCard(state.record.draft)}`;},
  couple:d=>isEvent(d)?eventPane(d):`${heading('Pasangan & teks','Nama, keluarga, tanggal utama, dan kata-kata untuk tamu.')}${identityLocked()?`<div class="helper-note" id="identity-lock-note">${icon('lock')}<p>${hasAccount()?'Undanganmu sudah pernah terbit, jadi nama mempelai dan tautannya tetap. Hubungi penjualmu kalau ada yang perlu dikoreksi.':'Nama mempelai, desain, dan tautan sudah ditetapkan saat pemesanan. Hubungi yang memberimu akses kalau ada yang perlu dikoreksi.'}</p></div>`:hasAccount()?`<div class="helper-note">${icon('heart')}<p>Mulai dari nama kalian. Nama dan tautan undangan masih bisa kamu ubah sampai undangannya pertama kali terbit.</p></div>`:''}${d.couple.map((person,i)=>card(i===0?'Mempelai pertama':'Mempelai kedua',`<div class="form-grid">${field('Nama panggilan',`couple.${i}.name`,{required:true,max:40})}${field('Nama lengkap',`couple.${i}.fullName`,{required:true,max:150})}</div>${getTemplate(d.templateId).arabic?field('Nama panggilan dalam huruf Arab',`couple.${i}.nameArabic`,{max:40,arabic:true,hint:'Tampil dalam kaligrafi Arab & inisial sampul, contoh: عائشة. Isi untuk kedua mempelai, atau kosongkan keduanya agar memakai huruf Latin. Minta keluarga memeriksa ejaannya.'}):''}${field('Keterangan keluarga',`couple.${i}.family`,{type:'textarea',max:500,hint:'Bisa diisi nama orang tua, urutan anak, atau dikosongkan.'})}${i===0&&getTemplate(d.templateId).brideChoice?brideChoice(d):''}`)).join('')}
    ${card('Tanggal dan tempat',`<div class="form-grid">${field('Tanggal utama','date',{type:'datetime-local',required:true})}<div class="studio-field"><label for="timezone">Zona waktu</label><select id="timezone" data-field="timeZone">${[['Asia/Jakarta','WIB · Indonesia Barat'],['Asia/Makassar','WITA · Indonesia Tengah'],['Asia/Jayapura','WIT · Indonesia Timur']].map(([value,label])=>`<option value="${value}" ${d.timeZone===value?'selected':''}>${label}</option>`).join('')}</select></div></div>${field('Kota atau lokasi singkat','location',{hint:'Tampil di sampul undangan.'})}`)}
    ${card('Kata-kata untuk tamu',`${field('Kutipan','quote',{type:'textarea',max:1500})}${field('Kalimat pembuka','introduction',{type:'textarea',max:2500})}${field('Kalimat penutup','closingText',{type:'textarea',max:2500})}${field('Sapaan kalau nama tamu tidak diisi','defaultGuest',{max:100})}`)}
    ${billingCard(d)}
    ${designCard(d)}`,
  events:d=>isEvent(d)?eventTimePane(d):`${heading('Acara & peta','Jadwal, tempat, dan peta yang bisa dibuka tamu.')}${sectionNote('map')}${d.events.map((event,i)=>`<article class="repeat-card"><div class="repeat-header"><span>Acara ${i+1}</span>${d.events.length>1?`<button type="button" class="icon-button danger" data-remove="events:${i}" aria-label="Hapus acara ${i+1}">${icon('trash')}</button>`:''}</div><div class="form-grid">${field('Nama acara',`events.${i}.title`,{required:true,max:100})}${field('Keterangan singkat',`events.${i}.subtitle`,{max:100})}${field('Mulai',`events.${i}.start`,{type:'datetime-local',required:true})}${field('Selesai',`events.${i}.end`,{type:'datetime-local',required:true})}</div>${field('Nama tempat',`events.${i}.venue`,{required:true})}${field('Alamat lengkap',`events.${i}.address`,{type:'textarea',max:500,rows:2})}${field('Kata pencarian Google Maps',`events.${i}.mapQuery`,{max:500,hint:'Digunakan tombol petunjuk arah.'})}${field('Embed Google Maps',`events.${i}.mapEmbed`,{type:'textarea',max:12000,rows:3,hint:'Kode <iframe> atau URL https://www.google.com/maps/embed?...'})}<button type="button" class="text-button" data-map-preview="${i}">${icon('eye')}Lihat peta</button><div id="map-preview-${i}" class="admin-map-preview"></div></article>`).join('')}<button type="button" class="studio-button secondary" data-add="events">${icon('plus')}Tambah acara</button>${getTemplate(d.templateId).id==='lamiang'?`<div class="subsection-heading"><h3>Urutan adat</h3></div>${field('Tahap adat, satu baris satu tahap','rites',{type:'textarea',max:1500,rows:9,hint:'Tulis “Nama: penjelasan”, paling banyak 8 baris. Daftar ini tampil di bawah acara pertama. Sesuaikan dengan adat keluarga. Manyaki Panganten tidak kami isikan karena ritual itu sakral bagi umat Kaharingan; tambahkan sendiri bila kalian menjalaninya.'})}`:''}`,
  music:d=>`${heading('Musik','Menemani tamu selama membaca undangan.')}${sectionNote('music')}<div class="panel">${uploadBox('music.src','Musik latar','audio','MP3, WAV, atau OGG · maksimal 20 MB')}${field('Nama lagu','music.name',{max:200})}<div class="studio-field"><label for="music-volume">Volume awal <span id="volume-label" style="color:var(--soft)">${Math.round(d.music.volume*100)}%</span></label><input type="range" id="music-volume" data-field="music.volume" min="0" max="1" step="0.05" value="${d.music.volume}"/></div><div id="upload-progress" class="upload-progress" role="status"></div><p class="muted">Sebagian browser baru memutar musik setelah tamu mengetuk layar. Pakai lagu milikmu atau yang sudah kamu izinkan.</p></div>`,
  story:d=>`${heading('Cerita cinta','Pertemuan pertama, lamaran, dan momen lain yang berarti.')}${sectionNote('story')}${d.story.map((item,i)=>`<article class="repeat-card"><div class="repeat-header"><span>Cerita ${i+1}</span><button type="button" class="icon-button danger" data-remove="story:${i}" aria-label="Hapus cerita ${i+1}">${icon('trash')}</button></div><div class="form-grid">${field('Tahun atau waktu',`story.${i}.year`,{max:40})}${field('Judul',`story.${i}.title`,{required:true,max:150})}</div>${field('Cerita',`story.${i}.text`,{type:'textarea',max:2500,rows:4})}</article>`).join('')||'<div class="studio-empty">Belum ada cerita.</div>'}<div class="aksi-bawah"><button type="button" class="studio-button secondary" data-add="story">${icon('plus')}Tambah cerita</button></div>`,
  gifts:d=>`${heading('Rekening','Untuk tamu yang ingin memberi hadiah. Nomornya bisa disalin.')}${sectionNote('gifts')}${field('Pengantar hadiah','giftIntro',{type:'textarea',max:1500})}${d.accounts.map((account,i)=>`<article class="repeat-card"><div class="repeat-header"><span>Rekening ${i+1}</span><button type="button" class="icon-button danger" data-remove="accounts:${i}" aria-label="Hapus rekening ${i+1}">${icon('trash')}</button></div><div class="form-grid">${bankField(account,i)}${field('Nomor rekening',`accounts.${i}.number`,{required:true,max:40})}</div>${field('Atas nama',`accounts.${i}.holder`,{required:true,max:150})}${uploadBox(`accounts.${i}.qr`,'Gambar QR (opsional)')}</article>`).join('')||'<div class="studio-empty">Belum ada rekening.</div>'}<div id="upload-progress" class="upload-progress" role="status"></div><div class="aksi-bawah"><button type="button" class="studio-button secondary" data-add="accounts">${icon('plus')}Tambah rekening</button></div>`,
  sections:d=>`${heading('Bagian yang tampil',`${isEvent(d)?'Nama, waktu, dan tempat acara':'Nama pasangan dan acara'} selalu tampil. Yang lain bisa disembunyikan tanpa menghapus isinya.`)}<div class="toggle-list">${sectionsFor(d).map(([key,label,description])=>`<label class="toggle-row"><span><strong>${label}</strong><small>${description}</small></span><span class="toggle"><input type="checkbox" data-field="sections.${key}" ${d.sections[key]??Object.values(ownSections).some(([own])=>own===key)?'checked':''}/><span></span></span></label>`).join('')}</div>`,
  sampleWishes:d=>`${heading('Ucapan contoh','Ucapan simulasi yang tampil di halaman /demo desain ini.')}${(d.sampleWishes||[]).map((_,i)=>`<article class="repeat-card"><div class="repeat-header"><span>Ucapan ${i+1}</span><button type="button" class="icon-button danger" data-remove="sampleWishes:${i}" aria-label="Hapus ucapan ${i+1}">${icon('trash')}</button></div>${field('Nama pengirim',`sampleWishes.${i}.name`,{required:true,max:80})}${field('Ucapan & doa',`sampleWishes.${i}.message`,{type:'textarea',required:true,max:500,rows:2})}</article>`).join('')||'<div class="studio-empty">Belum ada ucapan contoh.</div>'}<div class="aksi-bawah"><button type="button" class="studio-button secondary" data-add="sampleWishes">${icon('plus')}Tambah ucapan contoh</button></div>`,
  responses:()=>`${heading('RSVP & ucapan','Jawaban tamu masuk di sini. Ucapan baru langsung tampil di undangan, kecuali kamu menonaktifkan terbit otomatis.')}<div id="responses-content" class="studio-empty">Memuat…</div>`,
  access:accessPane,
};
/** A link with their names in it reads better than the one the system made up, and it cannot change once it is out. */
function slugIdea(){
  const idea=sebutan(state.record.draft).replace(/[’']/g,'').replace(/ & /g,'-').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
  return hasAccount()&&!state.record.publishedAt&&/^undangan-[a-f0-9]{8}$/.test(state.record.slug)&&idea.length>2&&bothNamed()?`<button type="button" class="text-button" data-slug="${idea}">Pakai /u/${idea}</button>`:'';
}
function buyerPane(buyer){
  const greeting=`Halo ${buyer.name}, `;
  return `${heading('Akses pembeli','Pembeli masuk dengan akun yang dibuatnya sendiri saat memesan. Kamu tidak perlu mengirim apa pun.')}<div class="access-panel"><span class="badge ${buyer.enabled?'published':'off'}">${buyer.enabled?'Akun aktif':'Akun nonaktif'}</span><div class="studio-field"><span class="label">Nama</span><p>${e(buyer.name)}</p></div>${buyer.username?`<div class="studio-field"><span class="label">Username</span><p>${e(buyer.username)}</p></div>`:''}${buyer.email?`<div class="studio-field"><span class="label">Akun Google</span><p>${e(buyer.email)}</p></div>`:''}${buyer.phone?`<div class="studio-field"><span class="label">WhatsApp</span><a href="https://wa.me/${buyer.phone}?text=${encodeURIComponent(greeting)}" target="_blank" rel="noopener">${phoneText(buyer.phone)}</a></div>`:''}<p class="muted">${buyer.username?'Kalau pembeli lupa passwordnya, buat yang baru lalu kirim ke WhatsApp-nya.':'Kalau pembeli tidak bisa lagi memakai akun Google-nya, buatkan username dan password.'} Pastikan dulu yang meminta memang pembelinya.</p><div class="access-actions"><button type="button" class="studio-button secondary" data-action="access-reset">${buyer.username?'Buat password baru':'Buat username dan password'}</button>${buyer.enabled?'<button type="button" class="text-button danger" data-action="access-revoke">Nonaktifkan akun</button>':''}</div></div>`;
}
function accessPane(){
  if(state.record.buyer)return buyerPane(state.record.buyer);
  const access=state.record.access;
  const event=isEvent(state.record.draft),who=event?'Pemesan':'Pasangan';
  return `${heading('Akses pembeli',`${who} bisa mengisi undangannya sendiri, tanpa melihat undangan lain.`)}<div class="access-panel"><span class="badge ${access?.enabled?'published':'off'}">${access?.enabled?'Akses aktif':access?'Akses nonaktif':'Belum ada akses'}</span>${access?`<div class="studio-field"><label for="access-user">Username</label><input id="access-user" value="${e(access.username)}" readonly/></div>`:''}<div class="studio-field"><span class="label">Halaman masuk</span><a href="/masuk" target="_blank" rel="noopener">${e(location.origin)}/masuk</a></div><p class="muted">${who} tidak bisa mengubah nama ${event?'acara':'mempelai'}, desain, dan tautan. Password hanya tampil saat dibuat; kalau hilang, buat yang baru.</p><div class="access-actions"><button type="button" class="studio-button primary" data-action="access-reset">${access?'Buat password baru':'Buat akses pembeli'}</button>${access?.enabled?'<button type="button" class="studio-button secondary danger" data-action="access-revoke">Nonaktifkan akses</button>':''}</div></div>`;
}
/** The password is shown once: for a couple after an invitation was made, for a member after the account was. */
function showCredentials(credentials,kind='customer'){
  if(!credentials)return;
  const forMember=kind==='member',made=kind==='custom',event=kind==='customer'&&isEvent(state.record?.draft),whose=event?'acara':'mempelai',dialog=document.createElement('dialog');dialog.className='credentials-dialog';
  const message=forMember?`Akun anggota Aksara Invitation\nHalaman masuk: ${location.origin}/masuk\nUsername: ${credentials.username}\nPassword: ${credentials.password}\n\nSimpan baik-baik, jangan dibagikan ke pembeli.`:kind==='account'?`Password baru untuk akun undanganmu di Aksara Invitation\nHalaman masuk: ${location.origin}/masuk\nUsername: ${credentials.username}\nPassword: ${credentials.password}\n\nPassword ini bisa kamu ganti sendiri di menu Akun.`:`Akses undangan Aksara Invitation\nHalaman masuk: ${location.origin}/masuk\nUsername: ${credentials.username}\nPassword: ${credentials.password}\n\n${made?'Selama undanganmu kami kerjakan, statusnya bisa dilihat di sana. Begitu jadi, isinya kamu lengkapi di halaman yang sama.':'Simpan akses ini secara pribadi. '+`Nama ${whose}`+' dan desain sudah ditentukan.'}`;
  dialog.innerHTML=`<h2>${forMember?'Akun anggota siap':kind==='account'?'Password baru siap':'Akses pembeli siap'}</h2><p>Password hanya ditampilkan sekali. ${forMember?'Kirim langsung ke anggotanya.':kind==='account'?'Kirim langsung ke pembelinya.':made?'Kirim ke pembelinya supaya bisa memantau pengerjaannya.':`Isi nama ${whose} dulu sebelum membagikannya kepada ${event?'pemesannya':'pasangan'}.`}</p><label for="customer-credentials">Pesan untuk dikirim</label><textarea id="customer-credentials" rows="7" readonly></textarea><p class="credential-status" role="status"></p><div class="access-actions"><button type="button" class="studio-button primary" data-copy-credentials>${icon('copy')}Salin</button><button type="button" class="studio-button secondary" data-close-credentials>Sudah disimpan</button></div>`;
  dialog.querySelector('textarea').value=message;
  dialog.querySelector('[data-copy-credentials]').onclick=async()=>{try{await navigator.clipboard.writeText(message);dialog.querySelector('[role="status"]').textContent='Tersalin. Kirim lewat pesan pribadi.';}catch{dialog.querySelector('textarea').select();dialog.querySelector('[role="status"]').textContent='Tekan Ctrl+C untuk menyalin.';}};
  dialog.querySelector('[data-close-credentials]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();
}

async function loadResponses(){
  const id=state.record.id;
  try{const {responses,autoResponses=true}=await api(`/api/admin/invitations/${id}/responses`);if(state.record?.id!==id||state.tab!=='responses')return;
    document.querySelector('#responses-content').className='response-list';
    document.querySelector('#responses-content').innerHTML=`<div class="helper-note"><p><strong>Terbit otomatis ${autoResponses?'menyala':'mati'}.</strong> ${autoResponses?'Ucapan tamu langsung tampil di undangan tanpa persetujuan.':'Ucapan tamu menunggu kamu tampilkan satu per satu.'}</p><button type="button" class="studio-button secondary" data-auto-responses="${!autoResponses}">${autoResponses?'Nonaktifkan terbit otomatis':'Aktifkan terbit otomatis'}</button></div>`+(responses.length?responses.slice().reverse().map(response=>`<article class="response-item"><div class="response-header"><h3>${e(response.name)}</h3><span class="badge">${{yes:'Hadir',no:'Tidak hadir',maybe:'Belum pasti',message:'Ucapan'}[response.attendance]}${response.guests?' · '+response.guests+' orang':''}</span></div><time>${e(new Date(response.createdAt).toLocaleString('id-ID'))}</time>${response.message?`<p>${e(response.message)}</p>`:'<p class="muted">Tanpa ucapan.</p>'}${response.message||response.figure?`<button type="button" class="studio-button secondary" data-moderate="${response.id}" data-visible="${!response.visible}">${icon(response.visible?'eye':'check')}${response.visible?'Sembunyikan':'Tampilkan'} ${response.figure&&!isFrame(response.figure.kind)?'di peta':'ucapan'}</button>`:''}</article>`).join(''):'<div class="studio-empty">Belum ada respons. Setelah undangan diterbitkan, konfirmasi tamu akan muncul di sini.</div>');
  }catch(error){const el=document.querySelector('#responses-content');if(el)el.textContent=error.message;}
}


function setBusy(value){state.busy=value;const fieldset=document.querySelector('#editor-fieldset');if(fieldset)fieldset.disabled=value;root.querySelectorAll('.editor-actions button,.preview-refresh').forEach(button=>button.disabled=value);}
async function saveRecord(){
  if(state.uploading)throw new Error('Tunggu upload selesai sebelum menyimpan.');
  const form=document.querySelector('#editor-form');if(form&&!form.reportValidity())throw new Error('Lengkapi kolom yang wajib diisi.');
  const record=state.record;
  // Date controls represent local wall time in the selected invitation zone.
  record.draft.date=localToISO(dateValue(record.draft.date));
  record.draft.events.forEach(event=>{event.start=localToISO(dateValue(event.start));event.end=localToISO(dateValue(event.end));});
  const billingPayload=isAdmin()&&!record.ownerId&&!record.orderPaid&&!record.custom?.paid&&record.billing?{billing:{free:Boolean(record.billing.free),amount:record.billing.amount,paid:Boolean(record.billing.paidAt)}}:{};
  state.record=await api(`/api/admin/invitations/${record.id}`,'PUT',{draft:record.draft,slug:record.slug,revision:record.revision,...(record.custom?{custom:record.custom}:{}),...billingPayload});
  state.dirty=false;
}
function saved(){
  renderStatus();if(state.tab==='photos')photoEditor.saved();else renderPane();
  const frame=document.querySelector('#invitation-preview');if(frame)frame.src=state.templateMode?`/demo/${state.record.id}?v=${Date.now()}`:`/preview/${state.record.id}`;
}
async function saveTemplate(){
  if(state.busy)return;
  if(state.uploading)throw new Error('Tunggu upload selesai sebelum menyimpan.');
  const form=document.querySelector('#editor-form');if(form&&!form.reportValidity())return;
  setBusy(true);
  try{
    const record=state.record, meta=record.templateMeta;
    record.draft.date=localToISO(dateValue(record.draft.date));
    record.draft.events.forEach(event=>{event.start=localToISO(dateValue(event.start));event.end=localToISO(dateValue(event.end));});
    const result=await api(`/api/admin/templates/${record.id}`,'PUT',{cover:meta.cover,short:meta.short,draft:record.draft});
    state.settings=result.settings;
    state.record={id:result.templateId,templateMeta:result,draft:result.draft};
    state.dirty=false;
    saved();
    toast('Template tersimpan. Halaman /demo dan katalog sudah diperbarui.');
  }catch(error){toast(error.message,true);}finally{setBusy(false);}
}
async function saveAndRender(publish=false){
  if(state.busy)return;
  if(!document.querySelector('#editor-form').reportValidity())return;
  if(publish&&hasAccount()&&!state.record.publishedAt&&bothNamed()&&!confirm(`Terbitkan undangan ${names(state.record)} di /u/${state.record.slug}?\n\nSetelah terbit, nama ${isEvent(state.record.draft)?'acara':'mempelai'} dan tautannya tidak bisa kamu ubah lagi. Isi yang lain tetap bisa diperbarui.`))return;
  setBusy(true);let kept=false;
  try{await saveRecord();kept=true;if(publish){await api(`/api/admin/invitations/${state.record.id}/publish`,'POST',{revision:state.record.revision});state.record=await api(`/api/admin/invitations/${state.record.id}`);}saved();toast(publish?'Undangan sudah terbit. Tautannya siap dibagikan.':'Tersimpan.');}
  catch(error){if(kept)saved();toast(error.message,true);}finally{setBusy(false);}
}
async function uploadFile(file,kind,onProgress){
  if(state.session.storage.provider!=='cloudinary')return uploadLocalFile(file,kind,onProgress);
  const signed=await api('/api/admin/uploads/sign','POST',{name:file.name,size:file.size,kind});
  if(new URL(signed.url).origin!=='https://api.cloudinary.com')throw new Error('Tujuan upload tidak valid.');
  await new Promise((resolve,reject)=>{
    const xhr=new XMLHttpRequest(),form=new FormData();
    for(const [key,value] of Object.entries(signed.fields))form.append(key,value);
    form.append('file',file);
    xhr.open('POST',signed.url);xhr.timeout=240000;
    xhr.upload.onprogress=event=>{if(event.lengthComputable)onProgress(Math.round(event.loaded/event.total*100));};
    xhr.onload=()=>{
      let result;try{result=JSON.parse(xhr.responseText);}catch{}
      if(xhr.status>=200&&xhr.status<300&&result?.public_id)resolve();
      else reject(new Error(`Cloudinary menolak upload (HTTP ${xhr.status}). ${typeof result?.error?.message==='string'?result.error.message:'Periksa format file, izin akun, dan kuota.'}`));
    };
    xhr.onerror=()=>reject(new Error('Tidak dapat terhubung langsung ke Cloudinary. Periksa koneksi atau pembatasan browser.'));
    xhr.ontimeout=()=>reject(new Error('Upload ke Cloudinary terlalu lama. Coba file lebih kecil atau koneksi yang lebih stabil.'));
    xhr.send(form);
  });
  return (await api('/api/admin/uploads/complete','POST',{ticket:signed.ticket})).asset;
}
function uploadLocalFile(file,kind,onProgress){
  return new Promise((resolve,reject)=>{
    const xhr=new XMLHttpRequest(),form=new FormData();form.append('file',file);form.append('kind',kind);
    xhr.open('POST',editorPath('/api/admin/uploads'));xhr.setRequestHeader('X-CSRF-Token',state.session.csrf);xhr.timeout=140000;
    xhr.upload.onprogress=event=>{if(event.lengthComputable)onProgress(Math.round(event.loaded/event.total*100));};
    xhr.onload=()=>{let result;try{result=JSON.parse(xhr.responseText);}catch{}if(xhr.status>=200&&xhr.status<300&&result?.asset?.url)resolve(result.asset);else reject(new Error(uploadError(xhr.status,result)));};
    xhr.onerror=()=>reject(new Error('Koneksi terputus. Coba upload kembali.'));xhr.ontimeout=()=>reject(new Error('Upload terlalu lama. Periksa koneksi lalu coba lagi.'));xhr.send(form);
  });
}
async function handleUpload(input){
  const files=[...input.files];if(!files.length)return;
  if(await photoEditor.upload(input,files))return;
  const path=input.dataset.upload,kind=input.dataset.kind,[file]=files,max=kind==='image'?10:20,progress=document.querySelector('#upload-progress');
  if(file.size>max*1024*1024){toast(`${file.name}: ukuran maksimal ${max} MB.`,true);input.value='';return;}
  uploading(true);progress.textContent=`Mengunggah ${file.name}`;
  try{
    const asset=await uploadFile(file,kind,percent=>{progress.textContent=percent===100?'Menyelesaikan upload…':`Mengunggah ${percent}%`;});
    if(path==='templateMeta.cover'){state.record.templateMeta.cover=asset.url;markDirty();toast('Thumbnail terunggah. Klik Simpan template untuk menerapkannya.');}
    else{set(path,asset.url);if(path==='music.src')set('music.name',asset.name);markDirty();toast('File terunggah. Simpan untuk menerapkannya.');}
  }catch(error){toast(error.message,true);}
  finally{uploading(false);renderPane();}
}

// ---- which page is on the screen
const office=createOffice({root,icon,api,notify:toast,state,shell,go,showCredentials,rows});
const buyer=createBuyerPages({root,icon,api,notify:toast,state,shell,called});
const home=()=>'beranda';
let here='',turn=0;
function go(path,replace=false){const hash='#/'+path;if(hash!==location.hash)history[replace?'replaceState':'pushState'](null,'',hash);return show();}
async function show(){
  let [name='',id='',part='']=location.hash.replace(/^#\/?/,'').split('/');const mine=++turn,still=()=>mine===turn;
  if(name==='anggota'&&isAdmin()){name='user';}
  if(isCustomer()&&!hasAccount()){
    if(!name||name==='beranda'){name='beranda';id='';part='';}
    else{name='undangan';part||=id===state.session.invitationId?part:id;id=state.session.invitationId;}
  }
  const tab=parts.find(([,slug])=>slug===part)?.[0];
  const sameInv=!state.templateMode&&state.record&&name==='undangan'&&id===state.record.id;
  const sameTpl=state.templateMode&&state.record&&name==='template'&&id===state.record.id;
  if((state.record&&!sameInv&&!sameTpl||office.unsaved())&&!canLeave()){history.pushState(null,'',here);return;}
  if(sameInv||sameTpl){state.tab=tabsNow().some(([other])=>other===tab)?tab:firstTab();here=location.hash;if(root.querySelector('.editor-workspace')){renderPane({focus:true});toPane();}else renderEditor();return;}
  state.record=null;state.templateMode=false;state.dirty=false;guestLinks.reset();photoEditor.leave();office.close();state.page={name,id,part};
  try{
    if(name==='template'&&id&&isAdmin()){
      const tpl=await api(`/api/admin/templates/${id}`);if(!still())return;
      state.templateMode=true;state.record={id:tpl.templateId,templateMeta:tpl,draft:tpl.draft};photoEditor.reset();
      state.tab=tabsNow().some(([other])=>other===tab)?tab:firstTab();renderEditor();
    }
    else if(name==='undangan'&&id){const record=await api(`/api/admin/invitations/${id}`);if(!still())return;if(isAdmin()&&!state.settings){try{({settings:state.settings}=await api('/api/admin/settings'));}catch{}}state.record=record;photoEditor.reset();if(record.progress)shell(progressPage(record),'undanganku');else{state.tab=tabsNow().some(([other])=>other===tab)?tab:firstTab();renderEditor();}}
    else if(isCustomer()){if(!buyer.has(name)){go(home(),true);return;}await buyer.open(name,still);if(!still())return;}
    else if(name==='baru'){state.offer=isMember()?await api('/api/admin/me'):await api('/api/admin/settings');if(!still())return;state.settings=state.offer.settings;shell(templatePicker(state.offer.settings,state.offer.member,isMember()),'undangan');root.querySelector('.template-workspace h1').focus({preventScroll:true});}
    else if(office.has(name)){await office.open(name,still);if(!still())return;countDue();}
    else if(name==='undangan'){const [invRes,setRes]=await Promise.all([api('/api/admin/invitations'),isAdmin()&&!state.settings?api('/api/admin/settings').catch(()=>null):null]);if(!still())return;state.records=invRes.invitations;if(setRes?.settings)state.settings=setRes.settings;countDue();renderList();}
    else {go(home(),true);return;}
    here=location.hash;scrollTo(0,0);
  }catch(error){if(!still())return;toast(error.message,true);if((name==='undangan'||name==='template')&&id&&(!isCustomer()||hasAccount()))go(home(),true);else if(!root.querySelector('.studio-main')?.innerHTML)shell(`<div class="workspace"><p class="studio-empty">${e(error.message)}</p></div>`,name);}
}
/** The numbers in the menu: sales whose money still has to move, and paid orders without a published invitation. */
function countDue(){
  const {name}=state.page,list=state.fees&&name==='setoran'?state.fees.fees:state.records.map(record=>record.fee).filter(Boolean);
  state.due=list.filter(fee=>fee.payout?!isMember()&&!fee.payout.paidAt:fee.amount!=null&&!fee.paidAt).length;
  state.todo=state.orders&&name==='pesanan'?state.orders.filter(order=>order.waiting&&(order.templateId===CUSTOM.id?!isMember():!order.own&&(isMember()||!order.memberId))).length:state.records.filter(record=>record.order&&record.status!=='published'&&(record.made?!isMember()&&record.status==='proses':!record.order.own&&(isMember()||!record.ownerId))).length;
}
/** A new part starts at its top; the menu above it stays where it is. */
function toPane(){const column=root.querySelector('.editor-form-column').getBoundingClientRect().top+scrollY,bars=innerWidth<=900?root.querySelector('.editor-tabs').offsetHeight+14:root.querySelector('.editor-heading').offsetHeight+20;if(scrollY>column-bars)scrollTo({top:column-bars,behavior:'instant'});}
const openTab=tab=>go(`${state.templateMode?'template':'undangan'}/${state.record.id}/${parts.find(([id])=>id===tab)[1]}`);
addEventListener('popstate',()=>{if(state.session?.authenticated)show();});

root.addEventListener('input',event=>{
  const input=event.target;
  if(input.id==='search-invitations'){listState.text=input.value;filterList();return;}
  if(input.id==='owner-filter'){listState.owner=input.value;filterList();return;}
  if(!state.record){office.input(input);return;}
  if(input.dataset.bankSelect!==undefined){
    const index=Number(input.dataset.bankSelect),bank=banks.find(item=>item.id===input.value);
    const custom=document.querySelector(`#bank-custom-${index}`),other=input.value==='other';
    custom.disabled=!other;custom.required=other;custom.parentElement.hidden=!other;
    set(`accounts.${index}.bank`,bank?bank.name:custom.value);
    document.querySelector(`[data-bank-preview="${index}"]`).innerHTML=bankLogo(bank?.name||'');
    markDirty();if(other)custom.focus();return;
  }
  if(input.id==='invitation-template'){
    const template=findTemplate(input.value);if(!template)return;
    state.record.draft.decoration=decorationForTemplate(state.record.draft.decoration,template.id);
    recropPortraits(state.record.draft.couple,getTemplate(state.record.draft.templateId).layout,template.layout);
    if(template.layout==='acara')state.record.draft.helat??=structuredClone(contohAcara.helat);
    state.record.draft.templateId=template.id;root.querySelector('.editor-tabs').outerHTML=editorTabs();document.querySelector('#editor-title').textContent=names(state.record);
    document.querySelector('#editor-template-name').textContent=template.name;markDirty();renderPane();document.querySelector('#invitation-template').focus();return;
  }
  if(input.dataset.tplShort!==undefined&&state.templateMode){state.record.templateMeta.short=input.value;markDirty();return;}
  if(input.name==='billing-mode'&&isAdmin()&&!state.templateMode){
    const prev=state.record.billing||{free:false,amount:null,paidAt:null};
    const isFree=input.value==='free';
    state.record.billing=isFree?{free:true,amount:0,paidAt:null}:{free:false,amount:prev.amount||null,paidAt:prev.paidAt||null};
    markDirty();renderPane();return;
  }
  if(input.dataset.billingAmount!==undefined&&isAdmin()&&!state.templateMode){
    const prev=state.record.billing||{free:false,amount:null,paidAt:null};
    state.record.billing={...prev,free:false,amount:angka(input.value)};
    markDirty();return;
  }
  if(input.dataset.billingPaid!==undefined&&isAdmin()&&!state.templateMode){
    const prev=state.record.billing||{free:false,amount:null,paidAt:null};
    const fallbackPrice=state.settings?hargaDasar(state.settings,state.record.custom?CUSTOM.id:state.record.draft.templateId):null;
    const nextAmount=prev.amount||(input.checked&&fallbackPrice?fallbackPrice:prev.amount);
    state.record.billing={...prev,free:false,amount:nextAmount,paidAt:input.checked?(prev.paidAt||new Date().toISOString()):null};
    markDirty();renderPane();return;
  }
  if(input.dataset.work){state.record.custom[input.dataset.work]=input.value;markDirty();return;}
  if(input.id==='invitation-slug'){state.record.slug=input.value;markDirty();return;}
  if(photoEditor.input(input))return;
  if(input.dataset.field){
    let value=input.type==='checkbox'?input.checked:input.type==='range'?Number(input.value):input.type==='datetime-local'?localToISO(input.value):input.value;
    set(input.dataset.field,value);markDirty();
    if(document.querySelector('#event-spoken')&&/^(events\.0\.start|timeZone)$/.test(input.dataset.field))document.querySelector('#event-spoken').firstChild.textContent=`${spoken(state.record.draft)} Acara yang mulai pukul 18.00 ke atas otomatis ditulis dengan malam hari berikutnya.`;
    if(input.id==='music-volume')document.querySelector('#volume-label').textContent=Math.round(value*100)+'%';
    if(!state.templateMode&&/^(couple|helat)\./.test(input.dataset.field)){document.querySelector('#editor-title').textContent=names(state.record);const idea=document.querySelector('#slug-idea');if(idea)idea.innerHTML=slugIdea();}
  }
});
root.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&event.target?.dataset?.nominalId){event.preventDefault();root.querySelector(`[data-simpan-nominal="${event.target.dataset.nominalId}"]`)?.click();}
});
root.addEventListener('change',event=>{if(event.target.dataset.upload)handleUpload(event.target);});
root.addEventListener('submit',async event=>{
  event.preventDefault();const form=event.target;
  if(form.id==='editor-form'){if(state.templateMode)await saveTemplate();else await saveAndRender();return;}
  const button=event.submitter||form.querySelector('[type=submit]');
  if(form.id!=='auth-form'){button.disabled=true;try{if(hasAccount())await buyer.submit(form);else await office.submit();}catch(error){toast(error.message,true);}finally{button.disabled=false;}return;}
  button.disabled=true;document.querySelector('#auth-error').textContent='';
  try{
    const values=new FormData(form);await api(form.dataset.setup==='true'?'/api/setup':'/api/login','POST',{username:values.get('username'),password:values.get('password')});
    await boot();
  }catch(error){const el=document.querySelector('#auth-error');if(el)el.textContent=error.message;else toast(error.message,true);button.disabled=false;}
});
root.addEventListener('click',async event=>{
  const button=event.target.closest('button');if(!button)return;const {dataset}=button;
  try{
    if(state.uploading||state.busy){toast('Tunggu proses yang sedang berjalan selesai.');return;}
    if(dataset.go){await go(dataset.go);return;}
    if(dataset.tab){await openTab(dataset.tab);return;}
    if(dataset.edit){await go(`undangan/${dataset.edit}`);return;}
    if(dataset.statusFilter!==undefined){listState.status=dataset.statusFilter;filterList();return;}
    if(dataset.designGroup!==undefined){root.querySelectorAll('[data-design-group]').forEach(other=>other.setAttribute('aria-pressed',other===button));root.querySelectorAll('.template-option').forEach(item=>{item.hidden=Boolean(dataset.designGroup)&&item.dataset.group!==dataset.designGroup;});return;}
    if(dataset.slug){state.record.slug=dataset.slug;markDirty();renderPane();document.querySelector('#invitation-slug').focus();return;}
    if(dataset.salinTeks){try{await navigator.clipboard.writeText(dataset.salinTeks);toast('Tautan tersalin.');}catch{prompt('Salin tautan:',dataset.salinTeks);}return;}
    if(!state.record&&await office.click(button))return;
    if(state.record&&photoEditor.click(button))return;
    if(dataset.quickUnpublish){
      const id=dataset.quickUnpublish, record=state.records.find(r=>r.id===id);
      if(!record||!confirm('Batalkan terbitan undangan ini? Tautan tamu tidak bisa dibuka sampai diterbitkan lagi.'))return;
      button.disabled=true;
      await api(`/api/admin/invitations/${id}/unpublish`,'POST',{revision:record.revision});
      state.records=(await api('/api/admin/invitations')).invitations;countDue();if(state.page.name==='undangan')renderList();else await show();toast('Terbitan dibatalkan.');return;
    }
    if(dataset.quickDelete){
      const id=dataset.quickDelete, record=state.records.find(r=>r.id===id), label=dataset.nama||'undangan ini';
      if(!confirm(`Hapus permanen undangan "${label}"?${record?.status==='published'?' Undangan ini sedang TERBIT dan tautannya akan berhenti bekerja.':''}${record?.responses?` ${record.responses} respons/ucapan tamu juga akan terhapus.`:''}`))return;
      button.disabled=true;
      await api(`/api/admin/invitations/${id}`,'DELETE');
      state.records=(await api('/api/admin/invitations')).invitations;countDue();if(state.page.name==='undangan')renderList();else await show();toast('Undangan dihapus.');return;
    }
    if(dataset.showSection){set('sections.'+dataset.showSection,true);markDirty();renderPane();return;}
    if(dataset.removeMedia){set(dataset.removeMedia,'');markDirty();renderPane();return;}
    if(dataset.remove){const [key,index]=dataset.remove.split(':');get(key).splice(Number(index),1);markDirty();renderPane();return;}
    if(dataset.add){
      const key=dataset.add;
      if(key==='sampleWishes')state.record.draft.sampleWishes??=[];
      const list=get(key),limit={events:8,story:12,accounts:8,'helat.undang':6,sampleWishes:20}[key];if(list.length>=limit)throw new Error(`Maksimal ${limit} bagian.`);
      list.push(key==='sampleWishes'?{name:'Tamu Contoh',message:'Selamat menempuh hidup baru!'}:key==='helat.undang'?{nama:'Nama pihak',ket:''}:key==='events'?{title:'Acara tambahan',subtitle:'',start:state.record.draft.events[0].start,end:state.record.draft.events[0].end,venue:'',address:'',mapQuery:'',mapEmbed:''}:key==='story'?{year:'',title:'Momen baru',text:''}:{bank:'',number:'',holder:'',qr:''});markDirty();renderPane();return;
    }
    if(dataset.mapPreview!==undefined){
      const index=dataset.mapPreview,raw=get(`events.${index}.mapEmbed`).trim();
      const src=raw.startsWith('<')?raw.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1]:raw;
      let url;try{url=new URL((src||'').replace(/&amp;/g,'&'));}catch{throw new Error('Tempel kode embed Google Maps terlebih dahulu.');}
      if(url.protocol!=='https:'||!['www.google.com','google.com','maps.google.com'].includes(url.hostname)||url.port||url.username||url.password||!(url.pathname==='/maps/embed'||url.pathname.startsWith('/maps/embed/')))throw new Error('Gunakan kode dari menu Sematkan peta di Google Maps.');
      const frame=document.createElement('iframe');frame.src=url.href;frame.title='Pratinjau lokasi acara';frame.loading='lazy';frame.referrerPolicy='no-referrer-when-downgrade';document.querySelector(`#map-preview-${index}`).replaceChildren(frame);return;
    }
    if(dataset.autoResponses!==undefined){button.disabled=true;await api(`/api/admin/invitations/${state.record.id}/responses`,'PATCH',{autoResponses:dataset.autoResponses==='true'});await loadResponses();toast(dataset.autoResponses==='true'?'Ucapan tamu sekarang langsung terbit.':'Terbit otomatis dimatikan, ucapan menunggu persetujuanmu.');return;}
    if(dataset.moderate){button.disabled=true;await api(`/api/admin/invitations/${state.record.id}/responses`,'PATCH',{id:dataset.moderate,visible:dataset.visible==='true'});await loadResponses();toast('Status ucapan diperbarui.');return;}
    switch(dataset.action){
      case 'list':await go('undangan');break;
      case 'new':await go('baru');break;
      case 'choose-template':{
        const template=findOffer(dataset.template);if(!template)throw new Error('Desain belum tersedia.');
        state.busy=true;const label=button.innerHTML;let record;
        root.querySelectorAll('[data-action="choose-template"]').forEach(el=>el.disabled=true);button.textContent='Membuat…';
        try{record=await api('/api/admin/invitations','POST',{templateId:template.id});}
        finally{state.busy=false;root.querySelectorAll('[data-action="choose-template"]').forEach(el=>el.disabled=false);button.innerHTML=label;}
        await go(`undangan/${record.id}`,true);showCredentials(record.credentials,template.id===CUSTOM.id?'custom':'customer');
        break;
      }
      case 'access-reset':case 'access-revoke':{
        if(isCustomer())return;
        const action=dataset.action==='access-reset'?'reset':'revoke';
        if((state.record.access||state.record.buyer) && !confirm(action==='reset'?'Buat password baru? Password dan sesi pembeli sebelumnya berhenti berlaku.':'Nonaktifkan akses pembeli? Undangan yang terbit tetap bisa dibuka tamu.'))return;
        setBusy(true);
        try{
          if(state.dirty)await saveRecord();
          const result=await api(`/api/admin/invitations/${state.record.id}/access`,'POST',{action,revision:state.record.revision});
          state.record=result.record;renderStatus();renderPane();
          if(result.credentials)showCredentials(result.credentials,state.record.buyer?'account':inWork(state.record)?'custom':'customer');else toast('Akses pembeli dinonaktifkan.');
        }finally{setBusy(false);}
        break;
      }
      case 'save-template':await saveTemplate();break;
      case 'reset-template-cover':
        if(!state.templateMode)return;
        state.record.templateMeta.cover='';markDirty();renderPane();toast('Thumbnail dikembalikan ke gambar default. Klik Simpan template untuk menyimpan.');break;
      case 'reset-template-demo':
        if(!state.templateMode)return;
        if(!confirm(`Kembalikan seluruh isi contoh dan thumbnail "${state.record.templateMeta.name}" ke bawaan asli?`))return;
        setBusy(true);
        try{
          const fresh=await api(`/api/admin/templates/${state.record.id}`,'DELETE');
          state.settings=fresh.settings;state.record={id:fresh.templateId,templateMeta:fresh,draft:fresh.draft};state.dirty=false;saved();toast('Template dikembalikan ke default bawaan.');
        }finally{setBusy(false);}break;
      case 'save':case 'preview':await saveAndRender();break;
      case 'publish':await saveAndRender(true);break;
      case 'unpublish':if(confirm('Hentikan publikasi? Tautan tamu tidak bisa dibuka sampai undangan diterbitkan lagi.')){setBusy(true);try{const result=await api(`/api/admin/invitations/${state.record.id}/unpublish`,'POST',{revision:state.record.revision});state.record.published=null;state.record.revision=result.revision;state.record.updatedAt=result.updatedAt;renderStatus();if(state.tab==='guests')renderPane();toast('Publikasi dihentikan.');}finally{setBusy(false);}}break;
      case 'copy-link':{const link=`${location.origin}/u/${state.record.slug}`;try{await navigator.clipboard.writeText(link);toast('Tautan undangan tersalin.');}catch{prompt('Salin tautan undangan:',link);}break;}
      case 'logout':if(canLeave()){await api('/api/logout','POST',{});state.record=null;state.dirty=false;photoEditor.leave();history.replaceState(null,'',location.pathname);await boot();}break;
    }
  }catch(error){button.disabled=false;toast(error.message,true);}
});
// Whoever comes back to look finds the news, or the finished invitation.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&root.querySelector('.pengerjaan'))show();});
window.addEventListener('beforeunload',event=>{if(state.dirty||state.uploading||office.unsaved()){event.preventDefault();event.returnValue='';}});
async function boot(){
  try{state.session=await api('/api/session');}
  catch{root.innerHTML='<main class="connection-error"><h1>Belum terhubung ke server.</h1><p>Periksa koneksimu, lalu coba lagi.</p><button class="studio-button primary" id="retry-connection">Coba lagi</button></main>';document.querySelector('#retry-connection').addEventListener('click',boot);return;}
  if(hasAccount())await buyer.load();
  if(state.session.authenticated)await show();else renderLogin(state.session);
}
boot();
