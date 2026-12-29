// Run against a separate test server, never the live data directory.
// See README for an isolated local server command (no production credentials).
// Start Chromium with --remote-debugging-port=9222, then: node tests/kantor-browser.mjs
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { availableTemplates } from '../src/templates.js';

const project=resolve(import.meta.dirname,'..'), output=resolve(project,'test-results');
const base=process.env.BROWSER_TEST_URL||'http://127.0.0.1:4180';
if(!/^http:\/\/(127\.0\.0\.1|localhost):4180$/.test(base))throw new Error('Use the isolated server on port 4180.');
const target=(await(await fetch('http://127.0.0.1:9222/json/list')).json()).find(item=>item.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
let id=0;const pending=new Map(),errors=[];
ws.addEventListener('message',({data})=>{
  const message=JSON.parse(data);
  if(message.id){const task=pending.get(message.id);pending.delete(message.id);clearTimeout(task?.timer);if(message.error)task?.reject(message.error);else task?.resolve(message.result);}
  else if(message.method==='Runtime.exceptionThrown')errors.push(message.params.exceptionDetails.exception?.description||message.params.exceptionDetails.text);
});
function send(method,params={}){return new Promise((resolve,reject)=>{const seq=++id;const timer=setTimeout(()=>{pending.delete(seq);reject(new Error('CDP timeout: '+method));},20000);pending.set(seq,{resolve,reject,timer});ws.send(JSON.stringify({id:seq,method,params}));});}
async function evaluate(expression){const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result.value;}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(expression){for(let i=0;i<80;i++){if(await evaluate(expression))return;await wait(100);}throw new Error('Timeout: '+expression);}
async function viewport(width,height,mobile=false){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});}
async function navigate(path=''){await send('Page.navigate',{url:base+'/'+path});await until("document.readyState==='complete'");await evaluate('document.fonts.ready');await wait(450);}
async function screenshot(name){const result=await send('Page.captureScreenshot',{format:'png'});await writeFile(resolve(output,name+'.png'),Buffer.from(result.data,'base64'));}
async function click(selector){await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);await wait(150);}
async function fill(selector,value){await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));})()`);}
async function check(selector,checked){if(await evaluate(`document.querySelector(${JSON.stringify(selector)}).checked`)!==checked)await click(selector);}
async function upload(selector,path){const {root}=await send('DOM.getDocument');const {nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector});await send('DOM.setFileInputFiles',{nodeId,files:[path]});await wait(100);await until("!document.querySelector('#editor-fieldset').disabled");}
async function noOverflow(width){const actual=await evaluate('document.documentElement.scrollWidth');assert.ok(actual<=width,`overflow ${actual} > ${width}`);}
const count=selector=>evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`),text=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent.replace(/\\s+/g,' ').trim()||''`),toast=words=>until(`document.querySelector('#admin-toast').textContent.includes(${JSON.stringify(words)})`);
const page=async(name,ready)=>{await click(`.menu [data-go="${name}"]`);await until(`!!document.querySelector(${JSON.stringify(ready)})`);assert.equal(await evaluate('location.hash'),'#/'+name);};
const sub=async(name,ready)=>{await click(`.subnav [data-go="${name}"]`);await until(`!!document.querySelector(${JSON.stringify(ready)})&&location.hash===${JSON.stringify('#/'+name)}`);await wait(80);};
const enter=async(username,password)=>{await navigate('masuk');await until("!!document.querySelector('#auth-form')");await fill('#auth-user',username);await fill('#auth-password',password);await click('#auth-form button');};
const leave=async()=>{await click('[data-action="logout"]');await until("!!document.querySelector('#auth-form')");};
const access=async()=>{const words=await evaluate("document.querySelector('#customer-credentials').value");await click('[data-close-credentials]');return [words.match(/Username: (\S+)/)[1],words.match(/Password: (\S+)/)[1]];};
const phone=()=>until("!!document.querySelector('.foto-telepon:not([data-memuat])')");
/** The crop of one photo, read from the page a guest would see or from the phone inside the editor. */
const crop=(id,inside=false)=>evaluate(`(()=>{const view=${inside?"document.querySelector('#foto-layar').contentWindow":'window'},img=view.document.querySelector('[data-tempat="${id}"]'),style=view.getComputedStyle(img);return {position:style.objectPosition,scale:style.scale,transform:style.transform,origin:style.transformOrigin,width:img.offsetWidth,height:img.offsetHeight};})()`);
try{
 await mkdir(output,{recursive:true});await send('Page.enable');await send('Runtime.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Page.bringToFront');await viewport(1280,900);
 // 0. Nothing decided yet: the catalogue asks instead of inventing a price.
 await navigate('');const storage=await evaluate("fetch('/api/session').then(r=>r.json())");assert.equal(storage.database.provider,'json','Only use isolated local JSON data for browser tests');
 await until("document.querySelector('.price').textContent!==''");assert.equal(await text('.price'),'Tanya harga');assert.equal(await text('#tiers'),'');assert.equal(await evaluate("document.querySelector('#sorotan').hidden"),true);
 // 1. The admin sets prices, puts two designs forward and adds a member.
 await enter('admin','local-browser-test-password');await until("!!document.querySelector('.menu')");
 await page('katalog','#katalog-form');for(const category of ['adat','bunga','arab','foto']){await fill(`[data-semua="${category}"]`,'199.000');await click(`[data-pasang="${category}"]`);}for(const id of ['kampung','istana'])await fill(`[data-harga="${id}"]`,'199000');for(const id of ['floral-reverie','sunset-bloom','monochrome-vows','champagne-vows'])await fill(`[data-harga="${id}"]`,'99.000');
 assert.match(await text('#contoh-coret'),/Rp199\.000Rp99\.000/);assert.equal(await text('#tanpa-harga'),'');assert.match(await text('#contoh-custom'),/Konsultasi lewat WhatsApp/);
 // A category of one's own at the top, with a design in it. Nothing is lost by walking away by accident.
 await click('[data-tambah-kategori]');const fresh=await evaluate("document.activeElement.dataset.nama");await fill(`[data-nama="${fresh}"]`,'Paling laris');await fill('[data-pindah="photobox"]',fresh);await toast('Photobox pindah ke Paling laris');for(let i=0;i<5;i++)await click(`[data-geser="${fresh}"][data-arah="-1"]`);assert.equal(await evaluate("document.querySelector('.kategori-nama').value"),'Paling laris');assert.equal(await text('#katalog-status'),'Belum disimpan');
 await evaluate("window.confirm=()=>false");await click('.menu [data-go="anggota"]');await wait(200);assert.equal(await count('#katalog-form'),1,'unsaved changes stay');await evaluate("window.confirm=()=>true");await click('#katalog-form [type=submit]');await toast('Katalog tersimpan');assert.equal(await text('#katalog-status'),'Semua perubahan tersimpan');await screenshot('kantor-katalog');
 await sub('promo','.subnav');await click('[data-go="promo/baru"]');await until("!!document.querySelector('#promo-form')");await fill('#kode','lebaran');await click('[name=jenis][value=persen]');await fill('#kode-nilai','15');assert.match(await text('#kode-contoh'),/Rp99\.000 menjadi Rp84\.150/);await fill('#kode-sampai','2099-12-31');await check('#kode-anggota',true);await click('#promo-form [type=submit]');await until("!!document.querySelector('.promo-baris')");assert.match(await text('.promo-baris'),/LEBARAN.*31 Desember 2099.*15%.*Berlaku/);
 await sub('sorotan','#sorot-form');for(const id of ['lamiang','hanami'])await click(`[data-sorot="${id}"]`);await fill('#sorot-judul','Musim hujan');await fill('.sorot-isi input','Baru');await check('#sorot-on',true);await click('#sorot-form [type=submit]');await toast('Sorotan tersimpan');
 await page('anggota','.workspace h1');await evaluate("location.hash='#/anggota/baru'");await until("!!document.querySelector('#anggota-form')");
 for(const [field,value] of [['nama','Rina Lestari'],['telepon','0813-1111-2222'],['user','rina'],['kode','rina']])await fill('#a-'+field,value);await click('#anggota-form [type=submit]');await until("!!document.querySelector('.credentials-dialog[open], dialog[open]')");await screenshot('kantor-anggota-baru');
 const member=await access();console.log('PASS: prices, featured designs and a new member');
 // Going back in the browser walks through the pages, and the frame around them stays put.
 await page('katalog','#katalog-form');await page('setoran','.workspace h1');await evaluate("window.kerangka=document.querySelector('.studio-sidebar');history.back()");await until("!!document.querySelector('#katalog-form')");assert.equal(await evaluate("window.kerangka===document.querySelector('.studio-sidebar')"),true);await leave();
 // 2. The member sees what is kept right away, raises a price, and cannot go below the admin's.
 await enter(...member);await until("!!document.querySelector('.simulasi')");assert.match(await text('.simulasi'),/Rp199\.000/);assert.match(await text('.simulasi'),/Rp19\.900/);assert.match(await text('.simulasi'),/Rp179\.100/);await fill('#sim-harga','300.000');assert.match(await text('.simulasi'),/Rp30\.000/);await fill('#sim-jumlah','2');assert.match(await text('.simulasi'),/Rp540\.000/);
 assert.equal(await count('.menu [data-go="katalog"], .menu [data-go="anggota"], .subnav'),0);
 await page('harga-saya','#milik-form');assert.match(await text('.kode-daftar'),/LEBARAN/);await fill('[data-harga="truntum"]','150.000');assert.match(await text('[data-terima="truntum"]'),/Paling rendah Rp199\.000/);await click('#milik-form [type=submit]');await wait(300);assert.deepEqual(await evaluate("fetch('/api/admin/me').then(r=>r.json()).then(d=>d.member.asks)"),{});
 await fill('[data-semua="adat"]','150.000');await click('[data-pasang="adat"]');assert.equal(await evaluate("document.querySelector('[data-harga=\"truntum\"]').value"),'199.000','a price for all stops at the floor');
 await fill('[data-harga="truntum"]','250.000');await click('#milik-form [type=submit]');await until("fetch('/api/admin/me').then(r=>r.json()).then(d=>d.member.asks.truntum===250000)");console.log('PASS: simulation and own prices with a floor');
 // 3. The member makes an invitation; the photo sits in the real design and stays exactly there for the guests.
 await page('undangan','.workspace h1');await click('[data-action="new"]');await until("!!document.querySelector('.template-options')");await click('[data-template="truntum"]');await until("document.querySelector('.credentials-dialog')?.open");const buyer=await access();
 await fill('[data-field="couple.0.name"]','Sekar');await fill('[data-field="couple.1.name"]','Bagus');await click('[data-tab="photos"]');await phone();
 const photo=resolve(project,'public/assets/lamiang/foto/halaman.webp');await click('[data-foto-pilih="potret-0"]');await upload('#foto-panel [data-upload]',photo);await fill('#foto-zoom','1.8');await fill('#foto-x','30');await fill('#foto-y','10');await wait(200);const chosen=await crop('potret-0',true);await screenshot('kantor-foto');
 await click('[data-foto-pilih="berdua"]');await upload('#foto-panel [data-upload]',photo);await click('[data-action="publish"]');await until("!!document.querySelector('.published-link a')");const link=await evaluate("document.querySelector('.published-link a').getAttribute('href')");
 await click('[data-action="list"]');await until("!!document.querySelector('.invitation-row')");assert.match(await text('.invitation-row'),/Rp25\.000 belum disetor/);await page('setoran','.workspace h1');assert.match(await text('.workspace'),/Rp25\.000/);
 for(const width of [390,320]){await viewport(width,800,true);for(const [name,ready] of [['beranda','.simulasi'],['harga-saya','#milik-form'],['undangan','.invitation-row'],['setoran','.workspace h1']]){await page(name,ready);await wait(100);await noOverflow(width);}}
 await click('[data-action="logout"]');await until("!!document.querySelector('#auth-form')");
 await viewport(390,844,true);await navigate(link.slice(1));await until("document.querySelector('.gl-sampul')?.dataset.siap!==undefined");await click('#open-invitation');await until("!!document.querySelector('[data-tempat=\"potret-0\"]')");assert.deepEqual(await crop('potret-0'),chosen,'guests see the photo exactly where it was put');console.log('PASS: photo placed in the design, same for the guests');
 // 4. The buyer gets the same photo editor and nothing of the office.
 await enter(...buyer);await until("!!document.querySelector('#editor-form')");assert.equal(await count('.menu'),0);assert.equal(await count('[data-tab="access"]'),0);assert.ok(!/setor|Rp25/i.test(await text('.studio-main')));await click('[data-tab="photos"]');await phone();await click('[data-foto-pilih="potret-0"]');await wait(200);assert.deepEqual(await crop('potret-0',true),chosen);await noOverflow(390);await leave();console.log('PASS: the couple sees the same editor');
 // 5. The admin marks the share as paid.
 await viewport(1280,900);await enter('admin','local-browser-test-password');await until("!!document.querySelector('.menu')");await until("!!document.querySelector('.invitation-row')");assert.match(await evaluate("[...document.querySelectorAll('.invitation-row')].find(row=>row.textContent.includes('Sekar')).textContent"),/Rina Lestari/);await page('setoran','.setoran-grup');await click('.setoran-grup li button');await until("fetch('/api/admin/fees').then(r=>r.json()).then(d=>d.fees.every(fee=>fee.paidAt))");await wait(200);assert.ok(!/belum disetor/i.test(await text('.setoran-grup li')));console.log('PASS: share marked as paid');
 // 6. The front page: struck-through prices, the featured designs under the adat band, and a member's own link.
 await navigate('');await until("!!document.querySelector('.price strong')");const price=id=>evaluate(`[...document.querySelectorAll('#catalog-grid .design-card')].find(card=>card.querySelector('a').getAttribute('href')==='/demo/${id}').querySelector('.price').innerText.replace(/\\s+/g,' ')`);
 assert.match(await price('truntum'),/Rp299\.000.*Rp199\.000/);assert.match(await price('sunset-bloom'),/Rp199\.000.*Rp99\.000/);assert.equal(await count('#catalog-grid .price s'),availableTemplates.length);assert.equal(await evaluate("document.querySelector('#filters button:nth-child(2)').textContent"),'Paling laris1');await click('#filters button:nth-child(2)');assert.deepEqual(await evaluate("[...document.querySelectorAll('#catalog-grid .design-card')].filter(card=>!card.hidden).map(card=>card.dataset.design)"),['photobox']);assert.equal(await evaluate("!!document.querySelector('#custom').getClientRects().length"),true);assert.match(await text('#custom a.button'),/Konsultasi lewat WhatsApp/);await click('#filters button:first-child');assert.equal(await text('#featured-title'),'Musim hujan');assert.equal(await count('#featured-list article'),2);
 assert.ok(await evaluate("(()=>{const y=s=>document.querySelector(s).getBoundingClientRect().top;return y('#hero')<y('#sorotan')&&y('#sorotan')<y('#katalog');})()"));assert.ok(await evaluate("[...document.querySelectorAll('[data-order],[data-consult]')].every(a=>a.href.startsWith('https://wa.me/6281227225453?'))"));
 for(const width of [1440,768,390,320]){await viewport(width,844,width<500);await navigate('dari/rina');await until("!!document.querySelector('.price strong')");await noOverflow(width);}
 assert.match(await price('truntum'),/Rp350\.000.*Rp250\.000/);assert.match(await price('sunset-bloom'),/Rp199\.000.*Rp99\.000/);assert.ok(await evaluate("[...document.querySelectorAll('[data-order],[data-consult]')].every(a=>a.href.startsWith('https://wa.me/6281311112222?'))"));assert.equal(await evaluate("document.querySelector('.brand').getAttribute('href')"),'/dari/rina');assert.match(await text('#seller'),/Rina Lestari/);await screenshot('kantor-tautan-anggota');
 assert.deepEqual(errors,[]);console.log('PASS: front page, featured designs and the member link; no page errors');
}catch(error){await screenshot('kantor-failure').catch(()=>{});console.error(error);console.error(errors);process.exitCode=1;}
finally{ws.close();}
