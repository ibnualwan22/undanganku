import { issueAccess, editorRecord, checkPrincipal, checkLocked, allowedAssets, memberScope } from './customer-access.mjs';
import { adjustFee, catalogue, createMember, feeRows, makeBuyerUsername, mayMove, memberInfo, ownShop, priceOpenFees, resetMember, setFee, settle, totals, updateMember, updateOwn, usernameTaken } from './members.mjs';
import { addPromo, changePromo, hiddenDesigns, promoRows, removePromo, saveFeatured, saveShop, text as shopText } from './shop.mjs';
import { checkHandedOver, inProgress, progress, saveWork } from './custom.mjs';
import { checkCustomer, customerPrincipal, customerScope, ownPage, prepare, register, resetCustomer, stopCustomer, updateCustomer } from './customers.mjs';
import { createGoogle, googleReady } from './google.mjs';
import { createOrdersAPI } from './orders-api.mjs';
import { statusOf } from './orders.mjs';
import { adminDashboard, adminEarned, createUser, customerDashboard, deleteUser, listUsers, memberDashboard, resetUserPassword, saveBilling, updateUser } from './users.mjs';
import { hariIni } from '../src/harga.js';
import { AppError, isEvent, validateInvitation, validateSampleWishes, publicInvitation, mapGuests, validateResponse } from './schema.mjs';
import { blankRecord, findRecord, checkRevision } from './store.mjs';
import { hashPassword, verifyPassword, createAuth } from './auth.mjs';
import { isFrame } from '../src/photobox-bingkai.js';
import { CUSTOM, findTemplate, sebutan } from '../src/templates.js';
import { buildDefaultDemo, collectDemoMediaUrls } from '../src/demo-defaults.js';
import { TEMPAT_CONTOH } from '../src/satu-kain-contoh.js';
import { storageStatus, uploadMedia } from './uploads.mjs';
import { signDirectUpload, completeDirectUpload } from './direct-uploads.mjs';

export function json(res,status,data) { res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}); res.end(JSON.stringify(data)); }
async function readBody(req,limit=512*1024) {
  if(Number(req.headers['content-length'])>limit) throw new AppError('Data terlalu besar.',413);
  if(Buffer.isBuffer(req.body)||typeof req.body==='string'){
    const body=Buffer.from(req.body);if(body.length>limit)throw new AppError('Data terlalu besar.',413);return body;
  }
  const parts=[]; let size=0;
  for await(const part of req) { size+=part.length; if(size>limit) throw new AppError('Data terlalu besar.',413); parts.push(part); }
  return Buffer.concat(parts);
}
async function readJSON(req) {
  if(!req.headers['content-type']?.startsWith('application/json')) throw new AppError('Gunakan data JSON.',415);
  // Vercel's Node runtime can supply an already-parsed JSON body.
  if(req.body && typeof req.body==='object' && !Buffer.isBuffer(req.body)){
    if(Buffer.byteLength(JSON.stringify(req.body))>512*1024)throw new AppError('Data terlalu besar.',413);
    return req.body;
  }
  try { return JSON.parse((await readBody(req)).toString('utf8')); } catch(error) { if(error instanceof AppError) throw error; throw new AppError('Data JSON tidak valid.'); }
}
const summary=record=>({id:record.id,slug:record.slug,names:sebutan(record.draft),date:record.draft.date,templateId:inProgress(record)?CUSTOM.id:record.draft.templateId||'floral-reverie',made:Boolean(record.custom),status:record.published?'published':inProgress(record)?'proses':'draft',revision:record.revision,updatedAt:record.updatedAt,publishedAt:record.publishedAt,responses:record.responses.length,ownerId:record.ownerId||null,fee:record.fee||null});
const loopback=req=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);

export async function createAPI({store,env,directory,google}) {
  if(env.ADMIN_PASSWORD && !(await store.read()).admin) {
    const password=await hashPassword(env.ADMIN_PASSWORD);
    await store.change(state=>{if(!state.admin)state.admin={username:env.ADMIN_USERNAME||'admin',password};});
  }
  const auth=createAuth(env.APP_ORIGIN?.startsWith('https://'),store.sessions);
  async function currentSession(req,required=false,mutation=false) {
    const session=required?await auth.require(req,mutation):await auth.session(req);
    if(!session)return null;
    const principal={role:'admin',...session.principal,username:session.username};
    try{checkPrincipal(await store.read(),principal);}catch(error){if(required)throw error;return null;}
    return {...session,...principal};
  }
  // Behind Vercel every request comes from the same machine; Vercel itself writes who is really asking.
  const visitor=req=>env.VERCEL&&req.headers['x-real-ip']||req.socket.remoteAddress;
  const setupAllowed=req=>loopback(req)&&!env.APP_ORIGIN;
  const limits=new Map();
  function throttle(key,max,window=600000) {
    const now=Date.now();
    for(const [k,v] of limits) if(v.until<now) limits.delete(k);
    const current=limits.get(key)||{count:0,until:now+window};
    current.count++; limits.set(key,current);
    if(current.count>max) throw new AppError('Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.',429);
  }
  const sales=createOrdersAPI({store,json,readJSON,throttle,visitor,currentSession}), viaGoogle=createGoogle({store,auth,env,throttle,visitor,google});
  /** Prices, featured designs, members, users, templates and their shares. True when the request was answered here. */
  async function office(req,res,path,method,current,url) {
    const member=current.role==='member', admin=current.role==='admin';
    const change=async mutator=>store.change(state=>{checkPrincipal(state,current);return mutator(state);});
    const answer=(status,data)=>{json(res,status,data);return true;};
    if(await sales.office(req,res,path,method,{admin,memberId:member?current.memberId:null,change}))return true;
    if(path==='/api/admin/dashboard' && method==='GET') {
      const state=await store.read();
      return answer(200,admin?adminDashboard(state):memberDashboard(state,current.memberId));
    }
    if(path==='/api/admin/fees' && method==='GET') {
      const state=await store.read(), rows=feeRows(state,member?current.memberId:null);
      return answer(200,{fees:rows,totals:totals(rows),...(admin?{earned:adminEarned(state).total}:{})});
    }
    if(member && path==='/api/admin/me') {
      const view=state=>ownShop(state,current.memberId);
      if(method==='GET')return answer(200,view(await store.read()));
      if(method==='PUT'){const input=await readJSON(req);return answer(200,await change(state=>{updateOwn(state,current.memberId,input);return view(state);}));}
    }
    const target=path.match(/^\/api\/admin\/members\/([a-f0-9-]{36})(\/password)?$/), promo=path.match(/^\/api\/admin\/promos(?:\/([a-f0-9-]{36}))?$/);
    const tplMatch=path.match(/^\/api\/admin\/templates\/([a-z0-9-]+)$/);
    const userMatch=path.match(/^\/api\/admin\/users(?:\/(member|customer|access)\/([a-zA-Z0-9-]+)(\/password)?)?$/);
    if(!(['/api/admin/settings','/api/admin/members','/api/admin/fees','/api/admin/fees/amount'].includes(path)||target||promo||tplMatch||userMatch))return false;
    if(!admin)throw new AppError('Halaman ini hanya untuk pengelola Aksara Invitation.',403);
    const list=state=>({members:state.members.map(item=>memberInfo(state,item))});
    if(path==='/api/admin/fees' && method==='PATCH') {
      const input=await readJSON(req);
      return answer(200,await change(state=>{settle(state,input.ids,input.paid);const rows=feeRows(state);return {fees:rows,totals:totals(rows),earned:adminEarned(state).total};}));
    }
    if(path==='/api/admin/fees/amount' && method==='PATCH') {
      const input=await readJSON(req);
      return answer(200,await change(state=>{adjustFee(state,input.id,input);const rows=feeRows(state);return {fees:rows,totals:totals(rows),earned:adminEarned(state).total};}));
    }
    if(path==='/api/admin/settings') {
      if(method==='GET')return answer(200,{settings:(await store.read()).settings});
      if(method==='PUT'){const input=await readJSON(req);return answer(200,await change(state=>{if(input.featured)saveFeatured(state,input.featured);else{saveShop(state,input);priceOpenFees(state);}return {settings:state.settings};}));}
    }
    if(tplMatch) {
      const [,templateId]=tplMatch, template=findTemplate(templateId);
      if(!template)throw new AppError('Desain undangan tidak ditemukan.',404);
      const defaults=await buildDefaultDemo(template.id);
      const view=state=>{
        const saved=state.settings.templates?.[template.id]||{};
        return {templateId:template.id,name:template.name,cover:saved.cover||'',defaultCover:`/assets/katalog/${template.id}.webp`,short:saved.short||'',defaultShort:template.short||'',customized:Boolean(saved.demo||saved.cover||saved.short),hasCustomDemo:Boolean(saved.demo),draft:saved.demo?structuredClone(saved.demo):structuredClone(defaults)};
      };
      if(method==='GET')return answer(200,view(await store.read()));
      if(method==='PUT') {
        const input=await readJSON(req);
        return answer(200,await change(state=>{
          const prev=state.settings.templates?.[template.id]||{};
          let cover=prev.cover||'';
          if(input.cover!==undefined) {
            const nextCover=shopText(input.cover,2000);
            if(nextCover && !state.assets.some(asset=>asset.url===nextCover && asset.kind==='image'))throw new AppError('Thumbnail harus diunggah melalui halaman admin terlebih dahulu.');
            cover=nextCover;
          }
          let short=prev.short||'';
          if(input.short!==undefined) {
            const nextShort=shopText(input.short,160);
            short=nextShort===template.short?'':nextShort;
          }
          let demo=prev.demo||null;
          if(input.resetDemo===true) demo=null;
          else if(input.draft!==undefined) {
            const stock=collectDemoMediaUrls(defaults);
            const validated=validateInvitation({...input.draft,templateId:template.id},`demo-${template.id}`,state.assets,stock);
            const sampleWishes=validateSampleWishes(input.draft.sampleWishes);
            demo={...validated,demo:true,...(sampleWishes.length?{sampleWishes}:{})};
          }
          if(!cover && !short && !demo) delete state.settings.templates[template.id];
          else state.settings.templates[template.id]={...(cover?{cover}:{}),...(short?{short}:{}),...(demo?{demo}:{})};
          return {...view(state),settings:state.settings};
        }));
      }
      if(method==='DELETE') {
        const part=url?.searchParams?.get('part')||'';
        return answer(200,await change(state=>{
          const prev=state.settings.templates?.[template.id];
          if(prev) {
            if(part==='demo') {
              delete prev.demo;
              if(!prev.cover && !prev.short) delete state.settings.templates[template.id];
            } else if(part==='cover') {
              delete prev.cover;
              if(!prev.demo && !prev.short) delete state.settings.templates[template.id];
            } else {
              delete state.settings.templates[template.id];
            }
          }
          return {...view(state),settings:state.settings};
        }));
      }
      return false;
    }
    if(userMatch) {
      const [,kind,id,pw]=userMatch;
      if(!kind && method==='GET')return answer(200,{users:listUsers(await store.read())});
      if(!kind && method==='POST'){const input=await readJSON(req);return answer(201,await change(async state=>{const made=await createUser(state,input);return {users:listUsers(state),...made};}));}
      if(kind && id && !pw && method==='PUT'){const input=await readJSON(req);return answer(200,await change(state=>{updateUser(state,kind,id,input);return {users:listUsers(state)};}));}
      if(kind && id && pw && method==='POST'){await readJSON(req);return answer(200,await change(async state=>{const result=await resetUserPassword(state,kind,id);return {users:listUsers(state),...result};}));}
      if(kind && id && !pw && method==='DELETE')return answer(200,await change(state=>{deleteUser(state,kind,id);return {users:listUsers(state)};}));
      return false;
    }
    if(promo) {
      const codes=state=>({promos:promoRows(state)}), [,id]=promo;
      if(method==='GET'&&!id){const state=await store.read();return answer(200,{...codes(state),settings:state.settings});}
      const input=await readJSON(req);
      if(method==='POST'&&!id)return answer(201,await change(state=>{addPromo(state,input);return codes(state);}));
      if(method==='PUT'&&id)return answer(200,await change(state=>{changePromo(state,id,input);return codes(state);}));
      if(method==='DELETE'&&id)return answer(200,await change(state=>{removePromo(state,id);return codes(state);}));
      return false;
    }
    if(path==='/api/admin/members') {
      if(method==='GET')return answer(200,list(await store.read()));
      if(method==='POST'){const input=await readJSON(req);return answer(201,await change(async state=>{const {member:made,credentials}=await createMember(state,input);return {...list(state),id:made.id,credentials};}));}
    }
    if(target && !target[2] && method==='PUT') {const input=await readJSON(req);return answer(200,await change(state=>{updateMember(state,target[1],input);return list(state);}));}
    if(target && target[2] && method==='POST') {await readJSON(req);return answer(200,await change(async state=>{const {credentials}=await resetMember(state,target[1]);return {...list(state),id:target[1],credentials};}));}
    return false;
  }
  return async function handleAPI(req,res,url) {
    const editorRoute=url.pathname.startsWith('/api/editor/');
    const path=editorRoute?url.pathname.replace('/api/editor/','/api/admin/'):url.pathname, method=req.method;
    if(await sales.listener(req,res,path,method))return;
    if(!['GET','HEAD'].includes(method)) {
      const expected=env.APP_ORIGIN || `http://${req.headers.host}`;
      if(req.headers.origin!==expected) throw new AppError('Permintaan berasal dari halaman yang tidak diizinkan.',403);
    }
    if(path==='/api/session' && method==='GET') {
      const current=await currentSession(req);
      const state=await store.read(), member=current?.role==='member'?state.members.find(item=>item.id===current.memberId):null;
      json(res,200,{initialized:!!state.admin,setupAllowed:setupAllowed(req),authenticated:!!current,...(current?{username:current.username,csrf:current.csrf,role:current.role,...(current.customerId?{account:true,...ownPage(state,checkCustomer(state,current),{summary,statusOf}).account}:current.role==='customer'?{invitationId:current.invitationId}:{}),...(member?{name:member.name}:{})}:{}),google:googleReady(env),storage:storageStatus(env),database:{provider:store.provider||'json'}}); return;
    }
    if(path==='/api/setup' && method==='POST') {
      if(!setupAllowed(req)) throw new AppError('Untuk hosting publik, isi ADMIN_PASSWORD di .env sebelum menjalankan server. Setup browser hanya tersedia di komputer lokal.',403);
      throttle(`setup:${visitor(req)}`,5);
      const input=await readJSON(req), username=String(input.username||'admin').trim();
      if(!/^[a-zA-Z0-9_.-]{3,40}$/.test(username)) throw new AppError('Username terdiri dari 3–40 huruf, angka, titik, garis bawah, atau tanda hubung.');
      const password=await hashPassword(input.password);
      await store.change(state=>{if(state.admin) throw new AppError('Akun admin sudah dibuat.',409);state.admin={username,password};});
      json(res,201,{...await auth.login(res,username)});return;
    }
    if(path==='/api/login' && method==='POST') {
      throttle(`login:${visitor(req)}`,15);
      const input=await readJSON(req), state=await store.read(), admin=state.admin, typed=String(input.username||'').trim().toLowerCase();
      const customer=state.customers.find(item=>item.enabled&&item.password&&item.username===typed);
      if(customer){if(!(await verifyPassword(input.password,customer.password)))throw new AppError('Username atau password tidak cocok.',401);json(res,200,await auth.login(res,customerScope(customer.id),customerPrincipal(customer)));return;}
      const record=state.invitations.find(item=>item.access?.username===input.username && item.access.enabled);
      const member=state.members.find(item=>item.username===input.username && item.enabled);
      const account=input.username===admin?.username?admin:member||record?.access;
      if(!account || !(await verifyPassword(input.password,account.password))) throw new AppError('Username atau password tidak cocok.',401);
      const principal=account===admin?{role:'admin'}:member?{role:'member',memberId:member.id,memberVersion:member.version}:{role:'customer',invitationId:record.id,accessVersion:account.version};
      json(res,200,await auth.login(res,account.username,principal));return;
    }
    if(path==='/api/daftar' && method==='POST') {
      throttle(`daftar:${visitor(req)}`,12);
      const input=await readJSON(req);if(input?.website)throw new AppError('Permintaan tidak valid.');
      const prepared=await prepare(input), customer=await store.change(state=>register(state,prepared));
      json(res,201,await auth.login(res,customerScope(customer.id),customerPrincipal(customer)));return;
    }
    if(await viaGoogle(req,res,url,path,method))return;
    if(path==='/api/akun' && ['GET','PUT'].includes(method)) {
      const current=await currentSession(req,true,method==='PUT');if(!current.customerId)throw new AppError('Halaman ini untuk akun pembeli.',403);
      if(method==='GET'){const state=await store.read();json(res,200,ownPage(state,checkCustomer(state,current),{summary,statusOf}));return;}
      throttle(`akun:${current.customerId}`,30);
      const input=await readJSON(req), {customer,page}=await store.change(async state=>{const customer=await updateCustomer(state,checkCustomer(state,current).id,input);return {customer,page:ownPage(state,customer,{summary,statusOf})};});
      // A new password ends every other session. This one goes on under a new key.
      const session=customer.version===current.customerVersion?null:await auth.login(res,customerScope(customer.id),customerPrincipal(customer));
      json(res,200,{...page,...(session?{csrf:session.csrf}:{})});return;
    }
    if(path==='/api/logout' && method==='POST') {await auth.require(req,true);await auth.logout(req,res);json(res,200,{ok:true});return;}
    if(path==='/api/catalogue' && method==='GET') {json(res,200,catalogue(await store.light(),url.searchParams.get('dari'),hariIni()));return;}
    const publicTpl=path.match(/^\/api\/templates\/([a-z0-9-]+)$/);
    if(publicTpl && method==='GET') {
      const template=findTemplate(publicTpl[1]);
      if(!template)throw new AppError('Desain tidak ditemukan.',404);
      const saved=(await store.light()).settings.templates?.[template.id]||null;
      json(res,200,{templateId:template.id,cover:saved?.cover||'',short:saved?.short||'',demo:saved?.demo||null});return;
    }
    if((path==='/api/promo'||path.startsWith('/api/pesanan'))&&await sales.buyer(req,res,path,method,url))return;
    if(path.startsWith('/api/admin/')) {
      const current=await currentSession(req,true,!['GET','HEAD'].includes(method));
      const customer=current.role==='customer', member=current.role==='member';
      // Someone else's invitation is not refused but simply not there, so its existence stays private as well.
      const ownRecord=(state,id)=>{const record=findRecord(state,id);if(member&&record.ownerId!==current.memberId||current.customerId&&record.customerId!==current.customerId)throw new AppError('Undangan tidak ditemukan.',404);if(customer)checkHandedOver(record);return record;};
      const theirs=path.match(/^\/api\/admin\/invitations\/([a-zA-Z0-9-]+)(?:\/(?:publish|unpublish|responses))?$/)?.[1];
      const buyerDash=path==='/api/admin/dashboard' && method==='GET';
      if(customer && (!editorRoute || !(buyerDash || theirs && (current.customerId || theirs===current.invitationId) || ['/api/admin/uploads','/api/admin/uploads/sign','/api/admin/uploads/complete'].includes(path))))throw new AppError('Anda hanya dapat mengelola undangan sendiri.',403);
      if(customer && buyerDash){json(res,200,customerDashboard(await store.read(),current,{summary,statusOf}));return;}
      const scope=current.customerId?customerScope(current.customerId):customer?current.invitationId:member?memberScope(current.memberId):null;
      if(!customer && await office(req,res,path,method,current,url))return;
      if(path==='/api/admin/invitations' && method==='GET') {
        const state=await store.read(), names=new Map(state.members.map(item=>[item.id,item.name])), customers=new Map(state.customers.map(item=>[item.id,item])), orders=new Map(state.orders.filter(order=>order.invitationId).map(order=>[order.invitationId,{code:order.code,buyer:order.buyer,own:Boolean(order.customerId),price:order.price,status:order.status}]));
        json(res,200,{invitations:state.invitations.filter(record=>!member||record.ownerId===current.memberId).map(record=>{const buyer=record.customerId?customers.get(record.customerId):null;const order=orders.get(record.id)||null;return {...summary(record),order,buyerUsername:buyer?.username||record.access?.username||null,buyerName:buyer?.name||order?.buyer?.name||null,...(member?{}:{owner:names.get(record.ownerId)||null,billing:record.billing||null})};})});return;
      }
      if(path==='/api/admin/invitations' && method==='POST') {
        const input=await readJSON(req);
        if(!input || typeof input!=='object' || Array.isArray(input))throw new AppError('Isi undangan tidak valid.');
        const snapshot=await store.read();
        if(member&&hiddenDesigns(snapshot).includes(input.templateId))throw new AppError('Desain ini sedang tidak ditawarkan.',404);
        const record=blankRecord(input.templateId,member?current.memberId:null), issued=await issueAccess(null,snapshot,input.buyerName||'');record.access=issued.access;
        await store.change(state=>{checkPrincipal(state,current);if(state.invitations.length>=1000)throw new AppError('Batas 1.000 undangan tercapai.');if(usernameTaken(state,record.access.username)){const fresh=makeBuyerUsername(state,input.buyerName||'');record.access.username=fresh;issued.credentials.username=fresh;}state.invitations.push(record);});
        json(res,201,{...editorRecord(record,false,await store.read(),current.role),credentials:issued.credentials});return;
      }
      if(path==='/api/admin/uploads' && method==='POST') {
        throttle(`upload:${current.username}`,80);
        const type=req.headers['content-type'];
        if(!type?.startsWith('multipart/form-data')) throw new AppError('Pilih file untuk diunggah.',415);
        const body=await readBody(req,21*1024*1024);
        let form;try{form=await new Request('http://localhost/upload',{method:'POST',headers:{'content-type':type},body}).formData();}catch{throw new AppError('Form upload tidak valid.');}
        const file=form.get('file'),kind=form.get('kind');
        if(!file || typeof file.arrayBuffer!=='function' || !['image','audio'].includes(kind)) throw new AppError('File atau jenis upload tidak valid.');
        const asset=await uploadMedia({buffer:Buffer.from(await file.arrayBuffer()),kind,name:file.name,env,directory});
        if(scope)asset.invitationId=scope;
        await store.change(state=>{checkPrincipal(state,current);state.assets.push(asset);});json(res,201,{asset});return;
      }
      if(path==='/api/admin/uploads/sign' && method==='POST') {
        throttle(`upload-sign:${current.username}`,80);
        json(res,200,signDirectUpload(await readJSON(req),env,Date.now(),scope));return;
      }
      if(path==='/api/admin/uploads/complete' && method==='POST') {
        throttle(`upload-complete:${current.username}`,120);
        const input=await readJSON(req), asset=await completeDirectUpload(input.ticket,env,{scope});
        if(scope)asset.invitationId=scope;
        await store.change(state=>{checkPrincipal(state,current);if(!state.assets.some(item=>item.id===asset.id))state.assets.push(asset);});
        json(res,201,{asset});return;
      }
      const match=path.match(/^\/api\/admin\/invitations\/([a-zA-Z0-9-]+)(?:\/(publish|unpublish|responses|access|billing))?$/);
      if(match) {
        const [,id,action]=match;
        if(method==='GET' && (!action || action==='responses')) {
          const state=await store.read(), mine=customer&&!action&&state.invitations.find(item=>item.id===id&&inProgress(item)&&(current.customerId?item.customerId===current.customerId:item.id===current.invitationId));
          if(mine){json(res,200,progress(state,mine));return;}
          const record=ownRecord(state,id);
          json(res,200,action==='responses'?{responses:record.responses,autoResponses:record.autoResponses!==false}:editorRecord(record,customer,state,current.role));return;
        }
        if(!action && method==='DELETE') {
          if(current.role!=='admin')throw new AppError('Hanya pengelola yang dapat menghapus undangan.',403);
          await store.change(state=>{
            checkPrincipal(state,current);
            findRecord(state,id);
            state.invitations=state.invitations.filter(item=>item.id!==id);
            for(const order of state.orders) if(order.invitationId===id) order.invitationId=null;
          });
          json(res,200,{ok:true});return;
        }
        const input=await readJSON(req);
        if(action==='billing' && method==='PATCH') {
          if(current.role!=='admin')throw new AppError('Hanya pengelola yang dapat mengatur pembayaran undangan.',403);
          const result=await store.change(state=>{
            checkPrincipal(state,current);
            const record=findRecord(state,id);
            saveBilling(state,record,input);
            record.revision++;record.updatedAt=new Date().toISOString();
            return editorRecord(record,false,state,'admin');
          });json(res,200,result);return;
        }
        if(action==='access' && method==='POST' && !customer) {
          if(!['reset','revoke'].includes(input.action))throw new AppError('Tindakan akses tidak valid.');
          const result=await store.change(async state=>{
            checkPrincipal(state,current);
            const record=ownRecord(state,id);checkRevision(record,input.revision);
            let credentials;
            // An invitation somebody ordered with an account opens with that account, and with nothing else.
            if(record.customerId){if(input.action==='reset')credentials=await resetCustomer(state,record,member?current.memberId:null);else stopCustomer(state,record,member?current.memberId:null);}
            else if(input.action==='reset'){const issued=await issueAccess(record.access,state,sebutan(record.draft));record.access=issued.access;credentials=issued.credentials;}
            else if(record.access){record.access.enabled=false;record.access.version++;}
            record.revision++;record.updatedAt=new Date().toISOString();
            return {record:editorRecord(record,false,state,current.role),...(credentials?{credentials}:{})};
          });json(res,200,result);return;
        }
        if(!action && method==='PUT') {
          const result=await store.change(state=>{
            checkPrincipal(state,current);
            const record=ownRecord(state,id);checkRevision(record,input.revision);
            if(customer)checkLocked(record,input,Boolean(current.customerId));
            const slug=String(input.slug||'').trim().toLowerCase();
            if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length>80 || slug.length<3) throw new AppError('Tautan undangan memakai 3–80 huruf kecil, angka, atau tanda hubung.');
            if(record.publishedAt && slug!==record.slug) throw new AppError('Tautan undangan yang pernah diterbitkan tetap agar tautan tamu tidak rusak.');
            if(state.invitations.some(item=>item.id!==id&&item.slug===slug)) throw new AppError('Tautan itu sudah dipakai undangan lain.',409);
            const draft=validateInvitation(input.draft,id,allowedAssets(state,record,current));
            // The share was worked out for the design it was published with; a member may not move it to another price afterwards.
            // Made-to-order work is the exception: whoever makes it may pick any catalogue or exclusive design for it.
            if(member&&!record.custom&&draft.templateId!==record.draft.templateId&&hiddenDesigns(state).includes(draft.templateId))throw new AppError('Desain itu sedang tidak ditawarkan.',403);
            if(member&&!mayMove(state,record,draft.templateId))throw new AppError(`Undangan ini sudah ${record.fee.payout?'dibayar':'terbit'}, dan harga desain itu berbeda. Untuk pindah ke sana, hubungi pengelola Aksara Invitation.`,403);
            if(record.custom&&!customer&&input.custom)saveWork(state,record,input.custom,current.role==='admin');
            if(current.role==='admin'&&input.billing&&typeof input.billing==='object'&&!record.ownerId)saveBilling(state,record,input.billing);
            record.draft=draft;record.slug=slug;record.revision++;record.updatedAt=new Date().toISOString();
            return editorRecord(record,customer,state,current.role);
          });json(res,200,result);return;
        }
        if(['publish','unpublish'].includes(action) && method==='POST') {
          const result=await store.change(state=>{
            checkPrincipal(state,current);
            const record=ownRecord(state,id);checkRevision(record,input.revision);
            if(action==='publish') {
              if(member&&inProgress(record))throw new AppError('Undangan custom diterbitkan pertama kali oleh pengelola Aksara Invitation.',403);
              const draft=validateInvitation(record.draft,id,state.assets);
              if(isEvent(draft)&&draft.events[0].venue===TEMPAT_CONTOH)throw new AppError('Isi nama tempat acara dulu sebelum menerbitkan.');
              if(current.customerId&&!isEvent(draft)&&draft.couple.some(person=>/^Mempelai (Wanita|Pria)$/.test(person.name)||/^Nama lengkap mempelai (wanita|pria)$/.test(person.fullName)))throw new AppError('Isi nama kedua mempelai dulu sebelum menerbitkan.');
              if(draft.sections.gifts&&!draft.accounts.length)throw new AppError('Tambahkan rekening terlebih dahulu atau matikan bagian Hadiah digital.');
              record.published=structuredClone(draft);record.publishedAt=new Date().toISOString();setFee(state,record);
            }else record.published=null;
            record.revision++;record.updatedAt=new Date().toISOString();const done=summary(record);if(customer){delete done.fee;delete done.ownerId;}return done;
          });json(res,200,result);return;
        }
        if(action==='responses' && method==='PATCH') {
          const result=await store.change(state=>{
            checkPrincipal(state,current);
            const record=ownRecord(state,id);
            if(typeof input.autoResponses==='boolean'){record.autoResponses=input.autoResponses;return {autoResponses:record.autoResponses};}
            const response=record.responses.find(item=>item.id===input.id);
            if(!response)throw new AppError('Respons tidak ditemukan.',404);
            response.visible=input.visible===true;return response;
          });json(res,200,result);return;
        }
      }
      throw new AppError('Halaman admin tidak ditemukan.',404);
    }
    const publicMatch=path.match(/^\/api\/invitations\/([a-z0-9-]+)(?:\/(rsvp|wishes|guests))?$/);
    if(publicMatch) {
      const [,slug,action]=publicMatch;
      const record=(await store.read()).invitations.find(item=>item.slug===slug&&item.published);
      if(!record)throw new AppError('Undangan belum diterbitkan atau tidak ditemukan.',404);
      if(method==='GET'&&!action){json(res,200,{...publicInvitation(record.published),slug});return;}
      if(method==='GET'&&action==='wishes') {json(res,200,{wishes:record.published.sections.wishes?record.responses.filter(item=>item.visible&&item.message).slice(-100).reverse().map(({name,message,figure})=>({name,message,...(isFrame(figure?.kind)?{frame:figure.kind}:{})})):[]});return;}
      if(method==='GET'&&action==='guests') {json(res,200,mapGuests(record));return;}
      if(method==='POST'&&action==='rsvp') {
        throttle(`rsvp:${record.id}:${visitor(req)}`,30);
        const input=await readJSON(req);
        if(input.website)throw new AppError('Permintaan tidak valid.');
        if(!/^[a-f0-9-]{36}$/.test(input.submissionId||''))throw new AppError('ID pengiriman tidak valid. Muat ulang halaman.');
        await store.change(state=>{
          const current=findRecord(state,record.id);
          if(!current.published || (!current.published.sections.rsvp&&!current.published.sections.wishes))throw new AppError('Formulir sedang ditutup.',403);
          if(current.responses.some(item=>item.id===input.submissionId))return;
          if(current.responses.length>=20000)throw new AppError('Formulir telah mencapai kapasitas. Hubungi penyelenggara.',409);
          current.responses.push({...validateResponse(input,current.published.sections),id:input.submissionId,visible:current.autoResponses!==false,createdAt:new Date().toISOString()});
        });json(res,201,{ok:true});return;
      }
    }
    throw new AppError('Halaman tidak ditemukan.',404);
  };
}
