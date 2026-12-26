// The walkable worlds in a real browser: run against a separate test server, never the live data directory.
// Start Chromium with --remote-debugging-port=9222, then: node tests/peta-browser.mjs kampung (or istana)
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const WORLDS={kampung:{title:'Kampung Hajatan',inside:1410,host:/Penerima tamu/,thanks:'Matur nuwun',gallery:'Galeri foto',figure:'peci'},istana:{title:'Pesta Istana',inside:1430,host:/Juru tulis istana/,thanks:'Terima kasih',gallery:'Dinding lukisan',figure:'bangsawan'}};
const design=process.argv[2]||'kampung',world=WORLDS[design];if(!world)throw new Error('Unknown world: '+design);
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
async function noOverflow(width){const actual=await evaluate('document.documentElement.scrollWidth');assert.ok(actual<=width,`overflow ${actual} > ${width}`);}
const request=async(path,method='GET',body)=>evaluate(`(async()=>{const session=await(await fetch('/api/session')).json();const response=await fetch(${JSON.stringify(path)},{method:${JSON.stringify(method)},headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf||''},${body===undefined?'':`body:JSON.stringify(${JSON.stringify(body)}),`}});return {status:response.status,data:await response.json()};})()`);
const motion=value=>send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
const open=async(path)=>{await navigate(path);await until(`!!window.${design}&&document.querySelector('.dunia').dataset.tahap==='muka'`);};
const touch=(type,x,y)=>send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y}]});
const text=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).textContent`);
const shown=selector=>evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});return !!el&&el.checkVisibility();})()`);
try{
 await mkdir(output,{recursive:true});await send('Page.enable');await send('Runtime.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Page.bringToFront');await motion('no-preference');
 // 1. A guest without a personal link: name, character, colour, then through the gate.
 await viewport(390,844,true);await send('Emulation.setTouchEmulationEnabled',{enabled:true});await open(`demo/${design}?scene=1`);await evaluate('localStorage.clear()');await open(`demo/${design}?scene=1`);
 assert.equal(await text('#cover-title'),'Salma & Faris');assert.equal(await evaluate('getComputedStyle(document.body,"::after").content'),'none');
 await click('#open-invitation');await fill('#kp-nama','Rahmat Hidayat');await click('[data-jenis="1"]');await click('[data-warna="3"]');await click('[data-mulai]');
 await until(`${design}.gim.posisi().y<${world.inside}&&!${design}.gim.pemain.gerak`);assert.equal(await text('.kp-kemajuan strong'),'Rahmat');await screenshot(design+'-gapura');
 console.log('PASS: title, character and the walk through the gate');
 // 2. The guide button walks to the reception table; the answer is kept when the character is changed.
 await click('.kp-lanjut');await until("!document.querySelector('.kp-bicara').hidden");assert.match(await text('.kp-bicara h2'),world.host);await click('.kp-jawab button');
 await click('.kp-form [type=submit]');assert.match(await text('.kp-galat'),/Pilih dulu/);
 await click('[name=attendance][value=yes]');await click('[data-ubah="1"]');await click('[data-ubah="1"]');await fill('.kp-form textarea','Kami <b>bertiga</b> datang!');await click('[data-ganti]');await click('[data-jenis="1"]');await click('[data-pakai]');
 assert.deepEqual(await evaluate("[document.querySelector('.kp-form output').textContent,document.querySelector('.kp-form textarea').value,document.querySelector('[value=yes]').checked]"),['3','Kami <b>bertiga</b> datang!',true]);
 await click('.kp-form [type=submit]');await until("document.querySelector('#kp-judul-panel').textContent==="+JSON.stringify(world.thanks));await click('[data-tutup]');await until(`!!${design}.gim.pemain.balon`);assert.equal(await evaluate(design+'.gim.pemain.balon.teks'),'Kami <b>bertiga</b> datang!');await screenshot(design+'-hadir');
 console.log('PASS: guest book, party of three and the wish balloon');
 // 3. A finger: a drag walks and stops with the finger, a tap on a guest greets them.
 const before=await evaluate(design+'.gim.posisi().x');await touch('touchStart',200,420);for(let i=1;i<6;i++)await touch('touchMove',200-i*9,420);await wait(500);await touch('touchEnd');await wait(80);const after=await evaluate(design+'.gim.posisi().x');assert.ok(before-after>25,`${before} -> ${after}`);await wait(200);assert.equal(await evaluate(design+'.gim.posisi().x'),after);
 const hour=()=>evaluate("document.querySelector('.dunia').dataset.waktu"),seen=new Set();for(let i=0;i<3;i++){await click('.kp-alat [data-waktu]');seen.add(await hour());}assert.equal(seen.size,3);
 if(design==='istana'){for(const [who,button] of [['mancur','koin'],['naga','naga']]){await evaluate(`istana.sapa('${who}')`);await wait(200);await evaluate(`[...document.querySelectorAll('.kp-jawab button')].find(b=>b.textContent.includes('${button}')).click()`);await wait(300);assert.ok(await evaluate("document.querySelector('.kp-bicara').hidden"));}}
 console.log('PASS: walking by finger and the three times of day');
 // 4. Every board opens, stays inside the screen, and counts as visited; the last one ends the tour.
 await motion('reduce');for(const width of [320,390,844,1440]){await viewport(width,width===844?390:width===1440?900:700,width<700);await wait(150);for(const id of ['acara','mempelai','akad','galeri','cerita','ucapan','kado','lokasi','penutup']){await evaluate(`${design}.buka(${JSON.stringify(id)})`);const box=await evaluate("(()=>{const p=document.querySelector('.kp-panel').getBoundingClientRect(),i=document.querySelector('.kp-isi');return [p.left,p.right-innerWidth,p.bottom-innerHeight,i.scrollWidth-i.clientWidth];})()");assert.ok(box[0]>=-1&&box[1]<=1&&box[2]<=1&&box[3]<=1,`${id} ${width}: ${box}`);}await noOverflow(width);}
 await evaluate("document.querySelector('.kp-panel').close()");assert.equal(await text('.kp-kemajuan span'),'9 dari 9 tempat');await until("document.querySelector('.kp-panel').open");assert.equal(await text('#kp-judul-panel'),world.thanks);
 await motion('no-preference');console.log('PASS: every board at 320, 390, 844 and 1440 px, and the closing words');
 // 5. Coming back: one tap and the guest is inside, with the same name.
 await viewport(390,844,true);await open(`demo/${design}?scene=1`);await click('#open-invitation');assert.equal(await evaluate("document.querySelector('.dunia').dataset.tahap"),'main');assert.equal(await text('.kp-kemajuan strong'),'Rahmat');
 // 6. Reading without playing, with reduced motion.
 await evaluate('localStorage.clear()');await motion('reduce');await open(`demo/${design}?scene=1&to=Bu%20Ratna`);assert.equal(await text('.kp-untuk strong'),'Bu Ratna');await click('[data-langsung]');await click('.kp-daftar [data-buka=galeri]');assert.equal(await text('#kp-judul-panel'),world.gallery);await click('[data-foto="1"]');assert.ok(await shown('.kp-besar img'));await click('.kp-besar .kp-silang');await click('.kp-isi [data-daftar]');assert.equal(await text('#kp-judul-panel'),'Daftar isi');await motion('no-preference');
 console.log('PASS: returning guest and reading without playing');
 // 7. Published: a guest answers, the host approves, and the next visitor meets them on the map.
 const login=await evaluate("(async()=>{const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'admin',password:'local-browser-test-password'})});return r.status;})()");assert.equal(login,200);
 const made=(await request('/api/admin/invitations','POST',{templateId:design})).data;let record=(await request('/api/admin/invitations/'+made.id)).data;Object.assign(record.draft.couple[0],{name:'Laras',fullName:'Laras Ayu'});Object.assign(record.draft.couple[1],{name:'Bagas',fullName:'Bagas Aji'});record.draft.brideFigure='hair';
 const saved=await request('/api/admin/invitations/'+made.id,'PUT',record);assert.equal(saved.status,200,JSON.stringify(saved.data));record=saved.data;assert.equal((await request(`/api/admin/invitations/${made.id}/publish`,'POST',{revision:record.revision})).status,200);
 const live=`u/${record.slug}?scene=1&to=Keluarga%20Wijaya`;await open(live);assert.equal(await text('#cover-title'),'Laras & Bagas');assert.equal(await evaluate(design+'.gim.tamu.length'),0);
 await evaluate(`${design}.mulaiMain(true);${design}.buka('rsvp')`);await click('[name=attendance][value=yes]');await fill('.kp-form textarea','Selamat dari Solo');await click('.kp-form [type=submit]');await until("document.querySelector('#kp-judul-panel').textContent==="+JSON.stringify(world.thanks));assert.match(await text('.kp-isi'),/disetujui tuan rumah/);
 await open(live);assert.equal(await evaluate(design+'.gim.tamu.length'),0);const {responses}=(await request(`/api/admin/invitations/${made.id}/responses`)).data;assert.equal(responses.length,1);assert.equal(responses[0].figure.kind,world.figure);
 assert.equal((await request(`/api/admin/invitations/${made.id}/responses`,'PATCH',{id:responses[0].id,visible:true})).status,200);await open(live);assert.deepEqual(await evaluate(design+'.gim.tamu.map(t=>[t.nama,t.ucapan])'),[['Keluarga Wijaya','Selamat dari Solo']]);
 if(design==='istana'){assert.equal(record.draft.brideFigure,'hair');await evaluate("istana.mulaiMain(true);istana.sapa('mempelai')");await wait(200);assert.match(await text('.kp-bicara h2'),/Putri Laras/);await click('.kp-jawab button');assert.deepEqual(await evaluate("[...document.querySelectorAll('.kp-orang [data-wajah]')].map(c=>c.dataset.wajah)"),['putri-rambut','pangeran']);}
 console.log('PASS: published world, approval and the guest on the map');
 // 8. A draft never sends an answer.

 await open(`preview/${made.id}?scene=1`);await evaluate(`${design}.mulaiMain(true);${design}.buka('rsvp')`);await click('[name=attendance][value=yes]');await fill('.kp-form [name=name]','Coba');await click('.kp-form [type=submit]');assert.match(await text('.kp-galat'),/pratinjau/);assert.equal((await request(`/api/admin/invitations/${made.id}/responses`)).data.responses.length,1);
 console.log('PASS: draft preview sends nothing');
 assert.deepEqual(errors,[]);console.log(world.title+': semua pemeriksaan lulus.');
}finally{ws.close();}
