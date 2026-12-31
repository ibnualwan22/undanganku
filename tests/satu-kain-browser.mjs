// Run against a separate test server, never the live data directory.
// See README for an isolated local server command (no production credentials).
// Start Chromium with --remote-debugging-port=9222, then: node tests/satu-kain-browser.mjs [admin|tamu]
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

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
const only=process.argv[2]||'',count=selector=>evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`),text=(selector,view='document')=>evaluate(`${view}.querySelector(${JSON.stringify(selector)})?.textContent.replace(/\\s+/g,' ').trim()||''`),toast=words=>until(`document.querySelector('#admin-toast').textContent.includes(${JSON.stringify(words)})`);
const motion=value=>send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]}),open=async()=>{await until("!!document.querySelector('.sk.siap')||!!document.querySelector('.siap')");await click('#open-invitation');await until("!document.querySelector('.sk-sampul')");};
const go=async(selector,ms=500)=>{await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({behavior:'instant',block:'center'})`);await wait(ms);};
async function admin(){
 await viewport(1280,900);await navigate('masuk');await until("!!document.querySelector('#auth-form')");await fill('#auth-user','admin');await fill('#auth-password','local-browser-test-password');await click('#auth-form button');await until("!!document.querySelector('.menu')");
 // The front page keeps quiet about it; the office finds it under a heading of its own.
 await evaluate("location.hash='#/baru'");await until("!!document.querySelector('[data-design-group=\"khusus\"]')");await click('[data-design-group="khusus"]');assert.equal(await count('.template-option:not([hidden])'),1);await screenshot('satu-kain-pilih');
 await click('[data-template="satu-kain"]');await until("!!document.querySelector('#editor-title')");await until("!!document.querySelector('[data-close-credentials]')");assert.match(await text('.credentials-dialog'),/Isi nama acara dulu/);await click('[data-close-credentials]');assert.equal(await text('#editor-title'),'Muwadda’ah Anfa’ Mutakhorrijin 2026');
 const tabs=await evaluate("[...document.querySelectorAll('.editor-tabs button')].map(b=>b.textContent.trim())");assert.deepEqual(tabs.slice(0,2),['Nama & teks','Waktu & tempat']);for(const gone of ['Cerita cinta','Hadiah digital','RSVP & ucapan'])assert.ok(!tabs.includes(gone),gone);
 assert.equal(await count('[data-field^="couple."]'),0);await fill('[data-field="helat.makna"]','Bukan sekadar kerumunan.');await click('[data-add="helat.undang"]');await fill('[data-field="helat.undang.2.nama"]','Segenap Alumni');await screenshot('satu-kain-teks');
 await click('[data-tab="events"]');assert.match(await text('#event-spoken'),/Sabtu malam Ahad, 16 Januari 2027, pukul 18\.30/);await fill('[data-field="events.0.start"]','2027-01-15T18:00');await fill('[data-field="events.0.end"]','2027-01-15T22:00');assert.match(await text('#event-spoken'),/Jum’at malam Sabtu, 15 Januari 2027, pukul 18\.00/);
 await fill('[data-field="events.0.venue"]','Halaman Pondok');await fill('[data-field="events.0.mapQuery"]','https://maps.app.goo.gl/contoh');await screenshot('satu-kain-waktu');
 await click('[data-tab="photos"]');await until("!!document.querySelector('.foto-telepon:not([data-memuat])')");await upload('[data-upload="gallery"]',resolve(project,'public/assets/satu-kain/contoh-1.webp'));await until("document.querySelectorAll('[data-foto-pilih]').length===1&&!document.querySelector('.foto-telepon[data-memuat]')");await wait(1200);await screenshot('satu-kain-foto');
 await click('[data-tab="sections"]');await wait(200);assert.equal(await count('[data-field^="sections."]'),6);await screenshot('satu-kain-bagian');
 await evaluate("document.querySelector('[data-action=\"save\"]').click()");await toast('simpan');await click('[data-action="publish"]');await wait(900);await screenshot('satu-kain-terbit');
 const slug=await evaluate("fetch('/api/admin/invitations').then(r=>r.json()).then(r=>r.invitations.find(item=>item.templateId==='satu-kain').slug)");
 await viewport(390,844,true);await navigate('u/'+slug+'?to='+encodeURIComponent('Budi'));await open();await go('.sk-waktu',1500);assert.match(await text('.sk-waktu'),/Januari 2027.*Jum’at malam Sabtu, 18\.00 WIB/);assert.match(await text('.sk-waktu'),/Halaman Pondok/);assert.equal(await count('.sk-undang h3'),3);assert.equal(await evaluate("document.querySelector('.sk a[href*=\"maps\"]').href"),'https://maps.app.goo.gl/contoh');await noOverflow(390);
 console.log('PASS: office, words, evening of the next day, photo, publication');
}
async function tamu(){
 for(const [width,height] of [[320,568],[360,640],[412,915],[768,1024],[1280,800]]){await viewport(width,height,width<800);await navigate('demo/satu-kain?to='+encodeURIComponent('Keluarga Besar Kiai Haji Ahmad Muhammad Abdurrahman Al-Hafidz'));await until("!!document.querySelector('.siap')");await wait(700);
  const inside=await evaluate("(()=>{const f=q=>document.querySelector(q).getBoundingClientRect(),b=f('#open-invitation'),t=f('#guest-name');return b.bottom<=f('.sk-pita').top&&t.left>=0&&t.right<=innerWidth&&t.bottom<=b.top;})()");await screenshot(`satu-kain-sampul-${width}`);assert.ok(inside,`the guest and the button fit at ${width}`);
  await open();await noOverflow(width);for(const part of ['makna','foto','waktu','undang','penutup']){await go(`[class*="sk-${part}"]`,part==='penutup'?2500:600);if([320,1280].includes(width))await screenshot(`satu-kain-${part}-${width}`);}}
 // Without motion everything stands there at once.
 await viewport(390,844,true);await motion('reduce');await navigate('demo/satu-kain');await open();for(const part of ['pohon','rumpun','sudut'])await go('.sk-'+part,250);await screenshot('satu-kain-tenang');assert.equal(await evaluate("[...document.querySelectorAll('[data-masuk]')].filter(el=>getComputedStyle(el).opacity==='0').length"),0);await motion('no-preference');
 console.log('PASS: five sizes, a long guest name, and calm motion');
}
try{
 await mkdir(output,{recursive:true});await send('Page.enable');await send('Runtime.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Page.bringToFront');
 if(only!=='tamu')await admin();if(only!=='admin')await tamu();
 assert.deepEqual(errors,[]);
}catch(error){await screenshot('satu-kain-failure').catch(()=>{});console.error(error);console.error(errors);process.exitCode=1;}
finally{ws.close();}
