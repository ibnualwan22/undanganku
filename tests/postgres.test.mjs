import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import pg from 'pg';
import { createStore, createConfiguredStore, isEmptyState } from '../server/store.mjs';
import { createPostgresStore } from '../server/postgres-store.mjs';
import { importJSON } from '../server/import-json.mjs';
import { hashPassword, verifyPassword } from '../server/auth.mjs';
import { createAPI, json } from '../server/api.mjs';

test('PostgreSQL migration, transactions, concurrent writes, persistent sessions and API', {skip:!process.env.TEST_DATABASE_URL}, async t => {
  // Only use TEST_DATABASE_URL. Create/drop a uniquely named test database;
  // never initialize, truncate or drop tables in the supplied database.
  const admin = new pg.Pool({connectionString:process.env.TEST_DATABASE_URL});
  const database = 'undangan_test_' + randomUUID().replaceAll('-','');
  const url = new URL(process.env.TEST_DATABASE_URL);url.pathname='/'+database;
  const env = {DATABASE_URL:url.href,MEDIA_STORAGE:'local'};
  const directory = await mkdtemp(join(tmpdir(),'undangan-pg-test-'));
  const stores=[], servers=[];
  try {
    await admin.query(`CREATE DATABASE "${database}"`);
    const local = await createStore(directory);
    const assetId=randomUUID(), responseId=randomUUID();
    const password=await hashPassword('migration-test-password');
    await local.change(state=>{
      state.admin={username:'admin',password};
      const asset={id:assetId,kind:'audio',name:'music.mp3',size:8000000,mime:'audio/mpeg',createdAt:new Date().toISOString(),provider:'cloudinary',url:'https://res.cloudinary.com/test/video/upload/music.mp3',publicId:'test/music'};
      state.assets.push(asset);
      const record=state.invitations[0];
      record.draft.music.src=asset.url;
      record.draft.accounts=[{bank:'Bank Contoh',holder:'Contoh',number:'001234567890',qr:''}];
      record.published=structuredClone(record.draft);record.publishedAt=new Date().toISOString();
      record.responses.push({id:responseId,name:'Tamu & Keluarga',attendance:'yes',guests:2,message:'Selamat!',visible:true,createdAt:new Date().toISOString(),figure:{kind:'peci',color:1}});
      record.responses.push({id:randomUUID(),name:'Tanpa tokoh',attendance:'no',guests:0,message:'',visible:false,createdAt:new Date().toISOString()});
      record.draft.couple[0].name='Draft baru';
      const member={id:randomUUID(),name:'Rina',code:'rina',phone:'6281200000000',username:'rina',password,version:1,enabled:true,prices:{klasik:null,istimewa:175000},asks:{truntum:175000},createdAt:new Date().toISOString()};
      state.members.push(member);record.ownerId=member.id;record.fee={templateId:record.draft.templateId,price:99000,percent:10,amount:9900,at:new Date().toISOString(),paidAt:null};
      const customer={id:randomUUID(),username:'budi.s',password,google:{sub:'108',email:'budi@contoh.id'},name:'Budi',phone:'6281234567890',version:1,enabled:true,createdAt:new Date().toISOString()};
      state.customers.push(customer,{...customer,id:randomUUID(),username:null,password:null,google:{sub:'109',email:''},createdAt:new Date(Date.now()+1000).toISOString()});record.customerId=customer.id;
      state.payment.qris='000201';state.payment.key={hash:'ab',createdAt:new Date().toISOString()};
      state.orders.push({id:randomUUID(),code:'AKS-2B3C4',token:'t'.repeat(24),templateId:'truntum',promo:{id:'x',code:'AWAL',normal:209000,cut:10000},ownerId:member.id,customerId:customer.id,buyer:{name:'Budi',phone:'6281234567890'},price:199000,amount:199123,percent:10,status:'menunggu',createdAt:new Date().toISOString(),expiresAt:new Date().toISOString(),paidAt:null,ref:null,via:null,invitationId:null});
      state.settings.shop.categories.push({id:'baru',name:'Pilihan'});Object.assign(state.settings.shop.designs.truntum,{category:'baru',price:99000});record.custom={brief:'Tema laut',eta:'2027-02-01',note:'',price:350000};
      state.promos.push({id:randomUUID(),code:'AWAL',kind:'rupiah',value:10000,until:'2027-01-31',on:true,members:false,createdAt:new Date().toISOString()});state.settings.featured={on:true,title:'Baru',intro:'',until:'',items:[{id:'lamiang',label:''}]};
    });
    const original=await readFile(join(directory,'store.json'),'utf8');
    const a=await createPostgresStore({env});stores.push(a);
    const b=await createPostgresStore({env});stores.push(b);
    await t.test('migration preserves hashes, URLs, drafts, publication, accounts and responses',async()=>{
      await assert.rejects(createConfiguredStore({directory,env}),/db:migrate-json/);
      assert.ok(isEmptyState(await a.read()));
      assert.equal((await importJSON(a,join(directory,'store.json'))).invitations,1);
      assert.deepEqual(await a.read(),local.read());assert.deepEqual(await a.light(),local.light());
      await a.change(state=>{state.orders[0].status='lunas';state.payment.on=true;});const paid=await b.light();assert.equal(paid.orders[0].status,'lunas');assert.equal(paid.payment.on,true);assert.equal(paid.payment.qris,'000201');
      await a.change(state=>{state.orders[0].status='menunggu';state.payment.on=false;});
      await a.change(state=>{state.customers[0].version++;state.customers.splice(1,1);state.invitations[0].customerId=null;});let kept=await b.read();assert.deepEqual([kept.customers.length,kept.customers[0].version,kept.invitations[0].customerId??null],[1,2,null]);
      const before=local.read();await a.change(state=>{state.customers=structuredClone(before.customers);state.invitations[0].customerId=before.invitations[0].customerId;});kept=await b.read();assert.deepEqual([kept.customers,kept.invitations[0].customerId],[before.customers,before.customers[0].id]);
      assert.ok(await verifyPassword('migration-test-password',(await a.read()).admin.password));
      assert.equal(await readFile(join(directory,'store.json'),'utf8'),original);
      await assert.rejects(importJSON(a,join(directory,'store.json')),/sudah berisi data/);
    });
    await t.test('concurrent clients preserve both edits and rollback failed transactions',async()=>{
      const before=(await a.read()).invitations[0].revision;
      await Promise.all([a.change(async state=>{await new Promise(r=>setTimeout(r,40));state.invitations[0].revision++;}),b.change(state=>{state.invitations[0].revision++;})]);
      assert.equal((await b.read()).invitations[0].revision,before+2);
      const snapshot=await a.read();
      await assert.rejects(a.change(state=>{state.admin.username='should-rollback';state.invitations.push({...structuredClone(state.invitations[0]),id:randomUUID()});}),error=>error.code==='23505');
      assert.deepEqual(await b.read(),snapshot);
    });
    await t.test('separate function instances share login/CSRF/logout and preserve published data',async()=>{
      for(const store of [a,b]){
        const api=await createAPI({store,env,directory});
        const server=createServer(async(req,res)=>{try{await api(req,res,new URL(req.url,'http://localhost'));}catch(error){json(res,error.status||500,{error:error.message});}});
        await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));servers.push(server);
      }
      const bases=servers.map(server=>'http://127.0.0.1:'+server.address().port);
      const login=await fetch(bases[0]+'/api/login',{method:'POST',headers:{Origin:bases[0],'Content-Type':'application/json'},body:JSON.stringify({username:'admin',password:'migration-test-password'})});
      assert.equal(login.status,200);const session=await login.json(),cookie=login.headers.get('set-cookie').split(';')[0];
      const headers={Cookie:cookie,Origin:bases[1],'X-CSRF-Token':session.csrf,'Content-Type':'application/json'};
      const secondSession=await(await fetch(bases[1]+'/api/session',{headers})).json();
      assert.equal(secondSession.authenticated,true);assert.equal(secondSession.database.provider,'postgres');
      const record=(await b.read()).invitations[0];
      const publicData=await(await fetch(bases[1]+'/api/invitations/'+record.slug)).json();
      assert.notEqual(publicData.couple[0].name,'Draft baru');
      assert.equal((await fetch(bases[1]+`/api/admin/invitations/${record.id}/responses`,{method:'PATCH',headers,body:JSON.stringify({id:responseId,visible:false})})).status,200);
      assert.equal((await a.read()).invitations[0].responses[0].visible,false);
      const create=await fetch(bases[1]+'/api/admin/invitations',{method:'POST',headers,body:JSON.stringify({templateId:'sunset-bloom'})});
      assert.equal(create.status,201);const sunset=await create.json();
      assert.equal((await a.read()).invitations.find(item=>item.id===sunset.id).draft.templateId,'sunset-bloom');
      assert.equal((await fetch(bases[1]+`/api/admin/invitations/${sunset.id}/publish`,{method:'POST',headers,body:JSON.stringify({revision:sunset.revision})})).status,200);
      const liveSunset=await(await fetch(bases[0]+'/api/invitations/'+sunset.slug)).json();
      assert.equal(liveSunset.templateId,'sunset-bloom');assert.equal(liveSunset.decoration,'/assets/sunset-bloom.webp');
      // Customer role and invitation scope must survive across Vercel instances.
      const customerLogin=await fetch(bases[0]+'/api/login',{method:'POST',headers:{Origin:bases[0],'Content-Type':'application/json'},body:JSON.stringify(sunset.credentials)});
      assert.equal(customerLogin.status,200);
      const customer=await customerLogin.json(),customerCookie=customerLogin.headers.get('set-cookie').split(';')[0];
      const customerHeaders={Cookie:customerCookie,Origin:bases[1],'X-CSRF-Token':customer.csrf,'Content-Type':'application/json'};
      const customerSession=await(await fetch(bases[1]+'/api/session',{headers:customerHeaders})).json();
      assert.equal(customerSession.role,'customer');assert.equal(customerSession.invitationId,sunset.id);
      assert.equal((await fetch(bases[1]+'/api/admin/invitations',{headers:customerHeaders})).status,403);
      assert.equal((await fetch(bases[1]+`/api/editor/invitations/${record.id}`,{headers:customerHeaders})).status,403);
      const own=await(await fetch(bases[1]+`/api/editor/invitations/${sunset.id}`,{headers:customerHeaders})).json();
      own.draft.location='Customer update';
      assert.equal((await fetch(bases[1]+`/api/editor/invitations/${sunset.id}`,{method:'PUT',headers:customerHeaders,body:JSON.stringify(own)})).status,200);
      assert.equal((await a.read()).invitations.find(item=>item.id===sunset.id).draft.location,'Customer update');
      const accessRevision=(await a.read()).invitations.find(item=>item.id===sunset.id).revision;
      assert.equal((await fetch(bases[1]+`/api/admin/invitations/${sunset.id}/access`,{method:'POST',headers,body:JSON.stringify({action:'revoke',revision:accessRevision})})).status,200);
      assert.equal((await(await fetch(bases[0]+'/api/session',{headers:{Cookie:customerCookie}})).json()).authenticated,false);
      assert.equal((await fetch(bases[1]+'/api/logout',{method:'POST',headers,body:'{}'})).status,200);
      assert.equal((await(await fetch(bases[0]+'/api/session',{headers:{Cookie:cookie}})).json()).authenticated,false);
    });
  } finally {
    for(const server of servers)await new Promise(resolve=>server.close(resolve));
    for(const store of stores)await store.close();
    await admin.query(`DROP DATABASE IF EXISTS "${database}" WITH (FORCE)`);await admin.end();
    await rm(directory,{recursive:true,force:true});
  }
});
