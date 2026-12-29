// Run against a separate test server, never the live data directory.
// See README for an isolated local server command (no production credentials).
// Start Chromium with --remote-debugging-port=9222, then: node tests/pembayaran-browser.mjs
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import qrcode from '../public/assets/vendor/qrcode.js';
import { SAMPLE } from './contoh-qris.mjs';
import { readQris } from '../src/qris.js';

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
const enter=async(username,password)=>{await navigate('masuk');await until("!!document.querySelector('#auth-form')");await fill('#auth-user',username);await fill('#auth-password',password);await click('#auth-form button');};
const leave=async()=>{await click('[data-action="logout"]');await until("!!document.querySelector('#auth-form')");};
/** What the listener on the VPS does: tell the website which payments came in. */
let key='';const hear=body=>fetch(base+'/api/pendengar',{method:'POST',headers:{authorization:'Bearer '+key,'content-type':'application/json'},body:JSON.stringify(body)}).then(answer=>answer.json());
const amount=()=>evaluate("Number(document.querySelector('.nominal .sr').textContent.replace(/\\D/g,''))"),paid=(ref,sum)=>hear({mutasi:[{ref,amount:sum,time:new Date().toISOString()}]});
const say=yes=>evaluate(`window.confirm=()=>${yes}`);
try{
 await mkdir(output,{recursive:true});await send('Page.enable');await send('Runtime.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Page.bringToFront');await viewport(1280,900);
 await enter('admin','local-browser-test-password');await until("!!document.querySelector('.menu')");const storage=await evaluate("fetch('/api/session').then(r=>r.json())");assert.equal(storage.database.provider,'json','Only use isolated local JSON data for browser tests');
 const rina=await evaluate(`(async()=>{const {csrf}=await(await fetch('/api/session')).json(),call=(path,method,body)=>fetch(path,{method,headers:{'content-type':'application/json','x-csrf-token':csrf},body:JSON.stringify(body)}).then(r=>r.json());await call('/api/admin/settings','PUT',{prices:{klasik:99000,istimewa:199000},strike:100000,percent:10});return (await call('/api/admin/members','POST',{name:'Rina',code:'rina',phone:'081311112222',username:'rina'})).credentials;})()`);
 // 1. Before the admin opens it, ordering goes through WhatsApp.
 await navigate('pesan/lamiang');await until("!!document.querySelector('.kabar a.button')");assert.match(await evaluate("document.querySelector('.kabar a.button').href"),/^https:\/\/wa\.me\//);assert.equal(await count('#formulir'),0);
 // 2. The printed QRIS is read from a picture, the key shows once, and the switch opens the catalogue.
 await navigate('admin#/pesanan/bayar');await until("!!document.querySelector('#qris-gambar')");const code=qrcode(0,'M');code.addData(SAMPLE,'Byte');code.make();const image=resolve(output,'qris-contoh.gif'),wrong=resolve(project,'public/assets/lamiang/foto/halaman.webp');await writeFile(image,Buffer.from(code.createDataURL(8,32).split(',')[1],'base64'));
 const choose=async path=>{const {root}=await send('DOM.getDocument'),{nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector:'#qris-gambar'});await send('DOM.setFileInputFiles',{nodeId,files:[path]});};
 await choose(wrong);await toast('belum terbaca');await choose(image);await until("!!document.querySelector('.qris-nama')");assert.equal(await text('.qris-nama'),'AKSARA CONTOHKEDIRI');
 await click('[data-bayar="kunci"]');await until("!!document.querySelector('#kunci')");key=await evaluate("document.querySelector('#kunci').value");assert.equal(key.length,43);await hear({});await page('harga','#harga-form');await evaluate("location.hash='#/pesanan/bayar'");await until("!!document.querySelector('[data-bayar=\"uji\"]')");assert.equal(await count('#kunci'),0,'the key shows once');assert.match(await text('.langkah + .langkah'),/Pendengar aktif/);
 await click('[data-bayar="uji"]');await until("!!document.querySelector('a[href^=\"/bayar/\"]')");const trial=await evaluate("document.querySelector('a[href^=\"/bayar/\"]').getAttribute('href')");await check('#bayar-on',true);await click('#bayar-form [type=submit]');await toast('bisa membayar di web');console.log('PASS: QRIS from a picture, the key and the switch');
 await navigate(trial.slice(1));await until("!!document.querySelector('.qr img')");await paid('uji',await amount());await until("/tersambung/.test(document.querySelector('h1').textContent)");console.log('PASS: a small test payment comes back by itself');
 // 3. A buyer from a member's link orders and pays on a phone.
 await viewport(390,844,true);await navigate('dari/rina');await until("document.querySelector('[data-order=\"truntum\"]')?.getAttribute('href')==='/pesan/truntum?dari=rina'");assert.equal(await evaluate("document.querySelector('#faq-pay').hidden"),false);
 for(const width of [320,390]){await viewport(width,844,true);await navigate('pesan/truntum?dari=rina');await until("!!document.querySelector('#formulir')");await noOverflow(width);}
 await click('#formulir button');assert.match(await text('#salah'),/Isi nama/);await fill('#nama','Budi Santoso');await fill('#telepon','0812-3456-7890');await click('#formulir button');await until("!!document.querySelector('.qr img')");await noOverflow(390);
 const sum=await amount(),read=await evaluate(`(async()=>{await new Promise(done=>{const script=document.createElement('script');script.src='/assets/vendor/jsqr.js';script.onload=done;document.head.append(script);});const scan=async source=>{const img=new Image();img.src=source;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const draw=canvas.getContext('2d');draw.drawImage(img,0,0);return jsQR(draw.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height)?.data;};return [await scan(document.querySelector('.qr img').src),await scan(document.querySelector('#simpan').href)];})()`);
 assert.ok(sum>199000&&sum<=199500);assert.equal(read[0],read[1],'the saved picture holds the same code');assert.ok(read[0].includes(`5406${sum}`));assert.throws(()=>readQris(read[0]),/nominal/,'whole, and for one amount only');assert.match(await text('#keadaan'),/berubah sendiri/);
 const order=await evaluate('location.pathname.slice(1)');await paid('lain',sum+1);await wait(300);assert.equal(await count('.qr img'),1);await paid('budi',sum);await until("/sudah masuk/.test(document.querySelector('h1').textContent)");assert.ok((await evaluate("document.querySelector('.kabar a.button').href")).startsWith('https://wa.me/6281311112222'));assert.ok(!/Budi/.test(await text('body')));
 // Without a listener the page says who checks it.
 await hear({masalah:'Login GoBiz berakhir'});await navigate('pesan/hanami');await until("!!document.querySelector('#formulir')");await fill('#nama','Sari');await fill('#telepon','081299990001');await click('#formulir button');await until("!!document.querySelector('#keadaan a')");assert.match(await text('#keadaan'),/satu per satu/);const other=await evaluate('location.pathname.slice(1)');await hear({});console.log('PASS: order, exact QR code, payment and the page that follows');
 // 4. The member finds the order, fills it in and says where the money goes.
 await navigate('masuk');await until("!!document.querySelector('.menu')");await leave();await enter(rina.username,rina.password);await until("!!document.querySelector('.simulasi')");for(const width of [320,390]){await viewport(width,844,true);for(const [name,ready] of [['pesanan','.pesanan-baris'],['setoran','#rekening-form'],['beranda','.simulasi']]){await page(name,ready);await wait(80);await noOverflow(width);}}
 await page('pesanan','.pesanan-baris');assert.equal(await count('.pesanan-baris'),1);assert.match(await text('.pesanan-baris'),/Budi Santoso.*Lunas/);assert.equal(await count('[data-putuskan], [data-go="pesanan/bayar"]'),0);assert.equal(await text('.menu [data-go="pesanan"] small'),'1');
 await page('setoran','#rekening-form');await fill('#r-bank','BCA');await fill('#r-nomor','123 456 7890');await fill('#r-nama','Rina');await click('#rekening-form button');await toast('Rekeningmu tersimpan');assert.match(await text('.workspace'),/Rp179\.100 ?akan ditransfer/);
 await page('pesanan','.pesanan-baris');await click('.pesanan-baris [data-edit]');await until("!!document.querySelector('#editor-form')");await evaluate("location.hash='#/pesanan'");await until("!!document.querySelector('.pesanan-baris')");await leave();
 // 5. The admin marks the other order by hand, and sends the member's part.
 await viewport(1280,900);await enter('admin','local-browser-test-password');await until("!!document.querySelector('.invitation-row')");assert.match(await text('.invitation-list'),/Pesanan Budi Santoso.*Rp179\.100 belum ditransfer/);
 for(const width of [320,390]){await viewport(width,844,true);for(const [name,ready] of [['pesanan','.pesanan-baris'],['setoran','[data-transfer]']]){await page(name,ready);await wait(80);await noOverflow(width);}await evaluate("location.hash='#/pesanan/bayar'");await until("!!document.querySelector('.langkah')");await noOverflow(width);assert.deepEqual(await evaluate("[...document.querySelectorAll('.menu .sidebar-item')].filter(item=>item.scrollWidth>item.clientWidth+1).map(item=>`${item.textContent} ${item.scrollWidth}>${item.clientWidth}`)"),[],`menu labels fit at ${width}`);}
 await viewport(1280,900);await page('pesanan','.pesanan-baris');await say(false);await click('[data-putuskan="lunas"]');assert.equal(await count('[data-putuskan="lunas"]'),1);await say(true);await click('[data-putuskan="lunas"]');await toast('Pesanan lunas');assert.match(await text('.workspace'),/ditandai sendiri/);
 await page('setoran','[data-transfer]');assert.match(await text('.setoran-grup'),/BCA 1234567890/);await click('[data-transfer]');await until("!!document.querySelector('[data-transfer-batal]')");assert.match(await text('.baris-angka'),/^Rp0 ?harus kamu transfer/);
 await navigate(other);await until("/sudah masuk/.test(document.querySelector('h1').textContent)");await navigate(order);await until("/sudah masuk/.test(document.querySelector('h1').textContent)");await navigate('bayar/'+'a'.repeat(24));await until("/tidak ditemukan/.test(document.querySelector('h1').textContent)");
 assert.deepEqual(errors,[]);console.log('PASS: member, manual confirmation and the transfer; no page errors');
}catch(error){await screenshot('pembayaran-failure').catch(()=>{});console.error(error);console.error(errors);process.exitCode=1;}
finally{ws.close();}
