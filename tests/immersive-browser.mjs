// Run against a separate test server, never the live data directory.
// See README for an isolated local server command (no production credentials).
// Start Chromium with --remote-debugging-port=9222, then: node tests/immersive-browser.mjs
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
const request=async(path,method='GET',body)=>evaluate(`(async()=>{const session=await(await fetch('/api/session')).json();const response=await fetch(${JSON.stringify(path)},{method:${JSON.stringify(method)},headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf||''},${body===undefined?'':`body:JSON.stringify(${JSON.stringify(body)}),`}});return {status:response.status,data:await response.json()};})()`);
const slide="(()=>{const all=[...document.querySelectorAll('.im-slide')],top=all.map(el=>Math.abs(el.getBoundingClientRect().top));return all[top.indexOf(Math.min(...top))].dataset.stop;})()";
const at=async key=>{await until(`${slide}===${JSON.stringify(key)}&&Math.abs(document.querySelector('[data-stop=${JSON.stringify(key)}]').getBoundingClientRect().top)<2`);
 // Paper that holds still on screen says nothing yet: the walk is over once the page itself rests.
 for(let last=-1,same=0;same<3;await wait(80)){const y=await evaluate('scrollY');same=y===last?same+1:0;last=y;}};
// A real finger: down, a few quick moves, up. The browser may add its own momentum, as on a phone.
const flick=async distance=>{const touch=(type,y)=>send('Input.dispatchTouchEvent',{type,touchPoints:y===undefined?[]:[{x:160,y}]}),from=distance>0?500:60;await touch('touchStart',from);for(let i=1;i<=4;i++){await touch('touchMove',from-distance*i/4);await wait(12);}await touch('touchEnd');};
const motion=value=>send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
const drawn=()=>evaluate("(()=>{const box=document.querySelector('.im-stage');return document.querySelector('.im').dataset.ready!==undefined&&box.querySelector('canvas')?.width>0;})()");
// Optional: name one design to test it alone, e.g. node tests/immersive-browser.mjs tirai-maroon
const designs=process.argv[2]?[process.argv[2]]:['karpet-sadu','tirai-maroon','taman-melati','hanami','taman-riyadh','sungai-nil','kelir','photobox'];
// A painting or a cloth is flat, so these designs have no 3D camera and one slide more: the quote.
const garden=design=>['taman-melati','hanami','taman-riyadh','sungai-nil','kelir','photobox'].includes(design);
// Photobox puts its photos on sheets, so the number of gallery slides follows its package.
const sheets=design=>Array.from({length:design==='photobox'?5:3},(_,i)=>'galeri-'+i);
// ?scene=manual draws one picture per slide instead of a film, which keeps this quick without a GPU.
const draw=()=>evaluate("(()=>{const s=window.invitationStage;for(let i=0;i<2;i++)s.step(.05,window.clock=(window.clock||0)+.05);return true;})()");
try{
 await mkdir(output,{recursive:true});await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
 await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Page.bringToFront');
 // 1. Moving camera: every way of travelling ends exactly on a slide.
 for(const design of designs){
  await motion('no-preference');await viewport(320,568,true);await navigate('demo/'+design+'?scene=low&to=Bapak%20Ahmad');await until("document.querySelector('.im')?.dataset.ready!==undefined");
  assert.equal(await evaluate("document.body.dataset.template"),design);assert.equal(await evaluate("document.querySelector('#guest-name').textContent"),'Bapak Ahmad');assert.equal(await drawn(),true);
  assert.equal(await evaluate("document.querySelector('#invitation-content').hidden"),true);
  await click('#open-invitation');await at('salam');if(garden(design)){await click('#im-next');await at('ayat');}await click('#im-next');await at('mempelai-0');
  // A short flick: the camera finishes the walk to the slide it was heading for.
  await wait(900);await evaluate("(()=>{const el=document.querySelector('[data-stop=\"mempelai-0\"]');scrollBy({top:el.offsetHeight-innerHeight+60,behavior:'instant'});})()");await at('mempelai-1');
  await click('.mobile-nav a[href="#acara"]');await at('acara-0');assert.equal(await evaluate("document.querySelector('.mobile-nav a.active').getAttribute('href')"),'#acara');
  console.log('PASS: camera walk, flick and menu · '+design);
  // One swipe is one slide, however hard; a slide taller than the screen is read to its end first.
  await viewport(390,844,true);await send('Emulation.setTouchEmulationEnabled',{enabled:true});await wait(400);const stops=await evaluate("[...document.querySelectorAll('.im-slide')].map(el=>[el.dataset.stop,el.offsetHeight-innerHeight])"),first=stops.findIndex(([key])=>key==='mempelai-0');
  await click('.mobile-nav a[href="#mempelai"]');await at('mempelai-0');await wait(900);
  for(const [index,distance] of [[first+1,440],[first+2,440],[first+1,-440]]){assert.ok(stops[index][1]<8,stops[index][0]);await flick(distance);await at(stops[index][0]);await wait(1500);await at(stops[index][0]);}
  await click('.mobile-nav a[href="#rsvp"]');await at('hadir');await wait(900);const long=await evaluate("document.querySelector('[data-stop=hadir]').offsetHeight-innerHeight");
  if(long>40){await flick(440);await wait(1500);assert.equal(await evaluate("(()=>{const box=document.querySelector('[data-stop=hadir]').getBoundingClientRect();return Math.abs(box.bottom-innerHeight)<3;})()"),true);await flick(440);await at('ucapan');}
  await send('Emulation.setTouchEmulationEnabled',{enabled:false});console.log('PASS: one swipe, one slide · '+design);
  // The camera is held steady: no hops between two pictures and no whip pans, even with uneven frame times.
  await navigate('demo/'+design+'?scene=manual');await until("!!window.invitationStage");await click('#open-invitation');
  if(garden(design)){
   const rough=await evaluate(`(()=>{const s=window.invitationStage;for(const part of [s.painter,s.scene,s.cloth])if(part)part.draw=()=>{};const found=[],place=()=>s.held??s.value;let t=1,k=0;
    for(let stop=1;stop<s.marks.length;stop++){s.goTo(stop);let p=place(),v=0,hop=0;
     for(let i=0;i<300;i++){const dt=[.0167,.02,.014,.024,.012,.0175][k++%6];s.step(dt,t+=dt);const speed=(place()-p)/dt;hop=Math.max(hop,Math.abs(speed-v)*dt);p=place();v=speed;}
     if(hop>.004||Math.abs(place()-stop)>.002||s.sets&&s.sets[stop].t<1.5)found.push([stop,hop.toFixed(4),place(),s.sets?.[stop].t]);}
    return found;})()`);
   assert.deepEqual(rough,[]);console.log('PASS: steady walk, every slide planted · '+design);continue;
  }
  const shaky=await evaluate(`(()=>{const s=window.invitationStage;s.renderer.render=()=>{};const found=[];let t=1,k=0;
   for(let stop=1;stop<s.walk.stops.length;stop++){s.goTo(stop);let p=null,q=null,v=null,hop=0,turn=0;
    for(let i=0;i<420;i++){const dt=[.0167,.02,.014,.024,.012,.0175][k++%6];s.step(dt,t+=dt);const now=s.camera.position.toArray(),aim=s.camera.quaternion.clone();
     if(p){const speed=now.map((x,a)=>(x-p[a])/dt);turn=Math.max(turn,aim.angleTo(q)/dt*57.3);if(v)hop=Math.max(hop,Math.hypot(...speed.map((x,a)=>x-v[a]))*dt);v=speed;}p=now;q=aim;}
    if(hop>.02||turn>80||Math.abs(s.value-stop)>.001)found.push([s.walk.stops[stop].key,hop.toFixed(3),turn.toFixed(0),s.value]);}
   return found;})()`);
  assert.deepEqual(shaky,[]);console.log('PASS: steady camera · '+design);
 }
 // 2. Every slide at phone, tablet and desktop sizes; no motion requested.
 await motion('reduce');
 for(const design of designs){
  for(const [width,height,mobile] of [[320,568,true],[390,844,true],[768,1024,true],[1440,900,false]]){
   await viewport(width,height,mobile);await navigate('demo/'+design+'?scene=manual');await until("document.querySelector('.im')?.dataset.ready!==undefined");await click('#open-invitation');await at('salam');await draw();await noOverflow(width);
   const keys=await evaluate("[...document.querySelectorAll('.im-slide')].map(el=>el.dataset.stop)");assert.deepEqual(keys,['sampul','salam',...(garden(design)?['ayat']:[]),'mempelai-0','mempelai-1','acara-0','hitung','acara-1','cerita',...sheets(design),'hadir','ucapan','hadiah','penutup']);
   const outside=await evaluate(`[...document.querySelectorAll('.im-panel :is(h2,h3,p,a,button,input,select,textarea,dd)')].filter(el=>{const r=el.getBoundingClientRect();return r.width>1&&!el.closest('.rsvp-trap')&&(r.left<-1||r.right>${width}+1);}).map(el=>el.textContent.slice(0,30))`);assert.deepEqual(outside,[]);
   for(const key of keys.slice(2)){await click('#im-next');await at(key);await draw();}
   assert.equal(await evaluate("document.querySelector('#im-next').hidden"),true);
   if(width===390||width===1440)await screenshot(`${design}-${width}`);
  }
  await click('a[href="#cover"].im-link');await at('sampul');
  console.log('PASS: every slide at four sizes · '+design);
 }
 // 3. Gallery, calendar, account number and sample RSVP.
 await viewport(390,844,true);await navigate('demo/'+designs[0]+'?scene=low');await until("document.querySelector('.im')?.dataset.ready!==undefined");await click('#open-invitation');await at('salam');
 await click('[data-gallery="0"]');assert.equal(await evaluate("document.querySelector('#gallery-dialog').open"),true);await until("document.querySelector('#dialog-image').naturalWidth>0");assert.equal(await evaluate("getComputedStyle(document.querySelector('#dialog-image')).visibility"),'visible');await evaluate("document.querySelector('#gallery-dialog').close()");
 await fill('#name','Tamu Uji');await fill('#attendance','yes');assert.equal(await evaluate("document.querySelector('#guest-count-field').hidden"),false);await fill('#message','Semoga bahagia.');await click('#rsvp-form [type=submit]');await until("document.querySelector('#wishes-list').textContent.includes('Semoga bahagia.')");
 console.log('PASS: gallery and sample RSVP');
 // 4. Admin → publish → guest RSVP → approved wish.
 await viewport(1280,940);await navigate('admin');
 const storage=await evaluate("fetch('/api/session').then(response=>response.json())");assert.equal(storage.database.provider,'json','Only use isolated local JSON data for browser tests');assert.equal(storage.storage.provider,'local');
 if(await evaluate("!!document.querySelector('#auth-user')")){await fill('#auth-user','admin');await fill('#auth-password','local-browser-test-password');await click('#auth-form button');}
 await until("!!document.querySelector('[data-action=new]')");await click('[data-action="new"]');await click(`[data-template="${designs[0]}"]`);await until("document.querySelector('.credentials-dialog')?.open");await click('[data-close-credentials]');
 await fill('#f-couple-0-name','Salma');await fill('#f-couple-0-fullName','Salma Azzahra');await fill('#f-couple-1-name','Faris');await fill('#f-couple-1-fullName','Faris Ramadhan');
 if(garden(designs[0]))assert.equal(await evaluate("!!document.querySelector('#f-couple-0-nameArabic')"),false);
 else{await fill('#f-couple-0-nameArabic','Salma');await click('[data-action="save"]');await until("document.querySelector('#admin-toast').textContent.includes('huruf Arab')");
  await fill('#f-couple-0-nameArabic','سلمى');await fill('#f-couple-1-nameArabic','فارس');}
 await click('[data-action="save"]');await until("document.querySelector('#save-state').textContent==='Semua perubahan tersimpan'");
 await click('[data-tab="photos"]');await until("!!document.querySelector('.foto-telepon:not([data-memuat])')");assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-foto-pilih]')].map(el=>el.dataset.fotoPilih)"),[...{kelir:['cover'],photobox:['cover','berdua']}[designs[0]]||[],'potret-0','potret-1']);
 const ownId=await evaluate("document.querySelector('#invitation-preview').getAttribute('src').split('/').at(-1)");let record=(await request('/api/admin/invitations/'+ownId)).data;
 assert.deepEqual(record.draft.couple.map(person=>person.nameArabic||''),garden(designs[0])?['','']:['سلمى','فارس']);assert.equal((await request('/api/admin/invitations/'+ownId+'/publish','POST',{revision:record.revision})).status,200);
 await viewport(390,844,true);await navigate('u/'+record.slug+'?scene=low');await until("document.querySelector('.im')?.dataset.ready!==undefined");await click('#open-invitation');await at('salam');assert.equal(await evaluate("document.body.dataset.immersive"),garden(designs[0])?'latin':'arabic');assert.equal(await evaluate("!!document.querySelector('.demo-notice, .preview-banner')&&getComputedStyle(document.querySelector('.demo-notice')).display!=='none'"),false,'sample notices are not shown to guests');
 await fill('#name','Tamu Terbit');await fill('#attendance','yes');await fill('#message','Barakallah.');await click('#rsvp-form [type=submit]');await until("document.querySelector('#form-feedback').textContent.length>5");
 const replies=(await request('/api/admin/invitations/'+ownId+'/responses')).data;assert.ok(JSON.stringify(replies).includes('Barakallah.'));
 console.log('PASS: admin, publish and guest RSVP');
 // A preview that starts hidden draws nothing, then works as soon as it is shown.
 if(garden(designs[0])){
  await navigate('');await evaluate(`(()=>{const f=document.createElement('iframe');f.id='late';f.style.display='none';f.src='/demo/${designs[0]}?scene=low';document.body.append(f);})()`);
  await until("document.querySelector('#late').contentDocument?.querySelector('.im')?.dataset.ready!==undefined");await wait(600);assert.deepEqual(errors,[]);
  await evaluate("document.querySelector('#late').style.cssText='position:fixed;inset:0;width:390px;height:800px;z-index:99'");await until("document.querySelector('#late').contentDocument.querySelector('canvas').width>300");await wait(400);assert.deepEqual(errors,[]);console.log('PASS: preview that starts hidden');
 }
 // 5. A device that cannot draw 3D still gets the whole invitation.
 const {identifier}=await send('Page.addScriptToEvaluateOnNewDocument',{source:"{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...rest){return /webgl/.test(kind)?null:get.call(this,kind,...rest);};}"});
 await navigate('demo/'+designs.at(-1));await until("document.querySelector('.im')?.dataset.still!==undefined");await click('#open-invitation');await at('salam');await click('.mobile-nav a[href="#rsvp"]');await at('hadir');await send('Page.removeScriptToEvaluateOnNewDocument',{identifier});
 console.log('PASS: still picture without WebGL');
 assert.deepEqual(errors,[]);console.log('PASS: no page errors');
}catch(error){console.error(error);if(errors.length)console.error(errors);process.exitCode=1;}
finally{ws.close();}
