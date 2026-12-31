// Run against a separate test server, never the live data directory.
// See README for an isolated local server command (no production credentials).
// Start Chromium with --remote-debugging-port=9222, then: node tests/gerbang-bulan-browser.mjs [admin|tamu]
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
async function until(expression,tries=120){for(let i=0;i<tries;i++){if(await evaluate(expression))return;await wait(100);}throw new Error('Timeout: '+expression);}
async function viewport(width,height,mobile=false){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});}
async function navigate(path=''){await send('Page.navigate',{url:base+'/'+path});await until("document.readyState==='complete'");await evaluate('document.fonts.ready');await wait(450);}
async function screenshot(name){const result=await send('Page.captureScreenshot',{format:'png'});await writeFile(resolve(output,name+'.png'),Buffer.from(result.data,'base64'));}
async function click(selector){await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);await wait(150);}
async function fill(selector,value){await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));})()`);}
async function check(selector,checked){if(await evaluate(`document.querySelector(${JSON.stringify(selector)}).checked`)!==checked)await click(selector);}
async function upload(selector,path){const {root}=await send('DOM.getDocument');const {nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector});await send('DOM.setFileInputFiles',{nodeId,files:[path]});await wait(100);await until("!document.querySelector('#editor-fieldset').disabled");}
async function noOverflow(width){const actual=await evaluate('document.documentElement.scrollWidth');assert.ok(actual<=width,`overflow ${actual} > ${width}`);}
const only=process.argv[2]||'',count=selector=>evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`),text=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent.replace(/\\s+/g,' ').trim()||''`);
const motion=value=>send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]}),ready=()=>until("document.querySelector('.gl-sampul')?.dataset.siap!==undefined"),lake=()=>until("document.querySelector('.gl-sampul').dataset.tutup!==undefined",300);
const go=async(selector,ms=500)=>{await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({behavior:'instant',block:'center'})`);await wait(ms);};
const phone=()=>until("!!document.querySelector('.foto-telepon:not([data-memuat])')"),place=async id=>{await click(`[data-foto-pilih="${id}"]`);await phone();};
async function tamu(){
 // The opening is a film over the cover; the page waits for it, and a guest may skip it.
 await motion('no-preference');await viewport(390,844,true);await navigate('demo/gerbang-bulan?to='+encodeURIComponent('Bu Ratna'));await ready();assert.equal(await text('#guest-name'),'Bu Ratna');assert.equal(await count('.gm-foto'),1);
 await click('#open-invitation');await until("document.querySelector('.gm-film.gm-ada')&&!document.querySelector('.gm-lewati').hidden",200);assert.equal(await evaluate("document.documentElement.classList.contains('gm-main')&&!('tutup' in document.querySelector('.gl-sampul').dataset)"),true);
 await click('.gm-lewati');await lake();assert.equal(await evaluate("document.querySelector('.gm-alam .gm-film')!==null&&document.querySelector('.gm-lewati').hidden&&!document.documentElement.classList.contains('gm-main')"),true,'the canvas goes on as the lake');await until("document.querySelector('#gl-sambut').dataset.ada!==undefined");await screenshot('gerbang-bulan-danau');await noOverflow(390);
 // The names stand inside the moon, however long they are.
 const inMoon=()=>evaluate("(()=>{const box=document.querySelector('.gl-sambut').getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2,r=document.querySelector('.gl').clientWidth*.395,range=document.createRange();range.selectNodeContents(document.querySelector('#gl-sambut'));return [...range.getClientRects()].every(c=>[c.left,c.right].every(a=>[c.top+c.height*.2,c.bottom-c.height*.2].every(b=>Math.hypot(a-x,b-y)<r)));})()");assert.equal(await inMoon(),true,'names in the moon');
 // Flowers grow, then bend: two moments differ, and out of sight the canvas is gone.
 await go('.gl-orang-0 .k-sabit',400);await until("!!document.querySelector('.gl-orang-0 .k-sabit.jadi canvas.angin')",200);const look=()=>evaluate("(()=>{const c=document.querySelector('.gl-orang-0 .k-sabit canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=97)s=(s*31+d[i])%1000003;return s;})()"),one=await look();await wait(900);assert.notEqual(await look(),one,'the wind blows');
 await go('.gl-penutup',500);await until("!document.querySelector('.gl-orang-0 .k-sabit canvas')&&getComputedStyle(document.querySelector('.gl-orang-0 .k-sabit .k-isi>img')).opacity==='1'");
 // A wish opens a lotus on the pond, where the koi swim.
 await go('#gl-kain',900);await until("document.querySelector('.gm-kolam').width>300");const pond=()=>evaluate("(()=>{const c=document.querySelector('.gm-kolam'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=3;i<d.length;i+=397)s=(s*31+d[i])%1000003;return s;})()"),still=await pond();await wait(700);assert.notEqual(await pond(),still,'the koi swim');const before=await count('#gl-kain [data-mekar]');await go('#rsvp-form',300);await fill('#attendance','yes');await fill('#message','Semoga sakinah.');await evaluate("document.querySelector('#rsvp-form').requestSubmit()");await go('#gl-kain',700);await until(`document.querySelectorAll('#gl-kain [data-mekar]').length===${before+1}`);
 // Back to the cover, and the film once more.
 await click('.gl-penutup a[href="#cover"]');await until("document.querySelector('#invitation-content').hidden&&!!document.querySelector('.gl-sampul .gm-film:not(.gm-ada)')");await click('#open-invitation');await until("!document.querySelector('.gm-lewati').hidden",200);await click('.gm-lewati');await lake();console.log('PASS: film, skip, wind, wish, start again');
 // Every size, without motion: everything stands there, and nothing is wider than the screen.
 await motion('reduce');for(const [width,height] of [[320,568],[360,640],[412,915],[768,1024],[1280,800]]){await viewport(width,height,width<800);await navigate('demo/gerbang-bulan?to='+encodeURIComponent('Keluarga Besar Kiai Haji Ahmad Muhammad Abdurrahman Al-Hafidz'));await ready();await wait(300);
  const inside=await evaluate("(()=>{const f=q=>document.querySelector(q).getBoundingClientRect(),b=f('#open-invitation'),t=f('#guest-name'),h=f('#cover-title');return b.bottom<=innerHeight&&t.left>=0&&t.right<=innerWidth&&t.bottom<=b.top&&h.bottom<=t.top;})()");assert.ok(inside,`names, guest and button fit at ${width}`);await click('#open-invitation');await until("document.querySelector('.gl-sampul').dataset.tutup!==undefined");await noOverflow(width);await until("!!document.querySelector('.gm-alam canvas.gm-ada')");}
 assert.equal(await evaluate("[...document.querySelectorAll('#invitation-content [data-masuk]')].filter(el=>!el.classList.contains('jadi')).length"),0);assert.equal(await count('canvas.angin'),0,'no wind without motion');await motion('no-preference');console.log('PASS: five sizes and calm motion');
}
async function admin(){
 await motion('reduce');await viewport(1280,940);await navigate('');assert.ok(await count('a[href="/demo/gerbang-bulan"]')>0);await navigate('admin');const storage=await evaluate("fetch('/api/session').then(response=>response.json())");assert.equal(storage.database.provider,'json','Only use isolated local JSON data for browser tests');
 if(await evaluate("!!document.querySelector('#auth-user')")){await fill('#auth-user','admin');await fill('#auth-password','local-browser-test-password');await click('#auth-form button');}
 await until("!!document.querySelector('[data-action=new]')");await click('[data-action="new"]');await click('[data-template="gerbang-bulan"]');await until("document.querySelector('.credentials-dialog')?.open");await click('[data-close-credentials]');
 // The cover photo is chosen on the cover itself, and says how it should be taken.
 await click('[data-tab="photos"]');await phone();assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-foto-pilih]')].map(el=>el.dataset.fotoPilih)"),['cover','berdua','potret-0','potret-1']);await place('cover');assert.match(await text('.foto-rasio b'),/Rasio 9:16/);
 await upload('[data-upload="coverPhoto"]',resolve(project,'public/assets/gerbang-bulan/foto/sampul.webp'));await phone();const inner="document.querySelector('#foto-layar').contentDocument";await until(`${inner}.querySelector('.gm-foto')&&!${inner}.querySelector('.gm-foto').getAttribute('src').startsWith('data:')`);await wait(700);await screenshot('gerbang-bulan-foto');
 await place('berdua');assert.match(await text('.foto-rasio b'),/Rasio 1:1/);await upload('[data-upload="couplePhoto"]',resolve(project,'public/assets/gerbang-bulan/foto/tawa.webp'));await phone();await until(`${inner}.querySelector('.gm-foto-hitung img')&&!${inner}.querySelector('.gm-foto-hitung img').getAttribute('src').startsWith('data:')`);
 await place('cover');await wait(500);assert.equal(await evaluate(`${inner}.querySelector('.gm-foto').checkVisibility({checkVisibilityCSS:true})`),true,'back on the cover');
 await click('[data-tab="sections"]');assert.match(await text('.editor-main,#editor-fieldset'),/Lambang 囍/);await check('[data-field="sections.xi"]',false);
 await click('[data-action="save"]');await until("document.querySelector('#save-state').textContent==='Semua perubahan tersimpan'");const own=await evaluate("document.querySelector('#invitation-preview').getAttribute('src').split('/').at(-1)"),record=await evaluate(`fetch('/api/admin/invitations/${own}').then(r=>r.json())`);
 await click('[data-action="publish"]');await until(`fetch('/api/invitations/${record.slug}').then(r=>r.ok)`);await viewport(390,844,true);await navigate('u/'+record.slug);await ready();assert.match(await evaluate("document.querySelector('.gm-foto').getAttribute('src')"),/^\/uploads\//);await click('#open-invitation');await until("document.querySelector('.gl-sampul').dataset.tutup!==undefined");assert.equal(await count('.gm-foto-hitung img'),1);assert.equal(await count('.gm-gerbang'),0);assert.equal(await count('.gm-xi'),0);await noOverflow(390);console.log('PASS: admin, cover photo, published page');
}
try{
 await mkdir(output,{recursive:true});await send('Page.enable');await send('Runtime.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Page.bringToFront');
 if(only!=='tamu')await admin();if(only!=='admin')await tamu();
 assert.deepEqual(errors,[]);console.log('PASS: no page errors');
}catch(error){await screenshot('gerbang-bulan-failure').catch(()=>{});console.error(error);console.error(errors);process.exitCode=1;}
finally{ws.close();}
