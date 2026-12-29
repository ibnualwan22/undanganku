// Run against a separate test server, never the live data directory.
// See README for an isolated local server command (no production credentials).
// Start Chromium with --remote-debugging-port=9222, then: node tests/photobox-browser.mjs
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
// Test photos made on the spot: the first number is the shape, so 'tegak' is upright and 'mendatar' is wide.
const photos=async names=>{const list=[];for(const [i,name] of names.entries()){const data=await evaluate(`(()=>{const c=document.createElement('canvas');[c.width,c.height]=${name==='tegak'?'[200,300]':'[300,200]'};const x=c.getContext('2d');x.fillStyle='hsl(${i*47%360} 60% 50%)';x.fillRect(0,0,300,300);return c.toDataURL('image/jpeg').split(',')[1];})()`),path=resolve(output,`foto-${name}-${i}.jpg`);await writeFile(path,Buffer.from(data,'base64'));list.push(path);}return list;};
const send_files=async(selector,files)=>{const {root}=await send('DOM.getDocument'),{nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector});await send('DOM.setFileInputFiles',{nodeId,files});await wait(100);await until("!document.querySelector('#editor-fieldset').disabled");await wait(250);};
const count=selector=>evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`),source=index=>evaluate(`document.querySelector('[data-lembar="pilih:${index}"] img').getAttribute('src')`),toast=()=>evaluate("document.querySelector('#admin-toast').textContent");
try{
 await mkdir(output,{recursive:true});await send('Page.enable');await send('Runtime.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Page.bringToFront');await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await viewport(1280,940);await navigate('admin');
 const storage=await evaluate("fetch('/api/session').then(response=>response.json())");assert.equal(storage.database.provider,'json','Only use isolated local JSON data for browser tests');assert.equal(storage.storage.provider,'local');
 if(await evaluate("!!document.querySelector('#auth-user')")){await fill('#auth-user','admin');await fill('#auth-password','local-browser-test-password');await click('#auth-form button');}
 await until("!!document.querySelector('[data-action=new]')");await click('[data-action="new"]');await click('[data-template="photobox"]');await until("document.querySelector('.credentials-dialog')?.open");await click('[data-close-credentials]');
 // 1. The guide: the recommended package first, one numbered place per photo.
 await click('[data-tab="photos"]');assert.equal(await evaluate("document.querySelector('[data-lembar-paket]:checked').value"),'18');assert.equal(await count('.lf-kosong'),18);assert.match(await evaluate("document.querySelector('.lf-siap').textContent"),/7 foto tegak, rasio 3:4.*900 × 1200.*11 foto mendatar, rasio 3:2/);assert.equal(await evaluate("document.querySelector('.lf-kosong').textContent"),'1tegak3:4');await until("!!document.querySelector('.foto-telepon:not([data-memuat])')");assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-foto-pilih]')].map(el=>el.dataset.fotoPilih)"),['cover','berdua','potret-0','potret-1']);await click('[data-foto-pilih="berdua"]');assert.match(await evaluate("document.querySelector('#foto-panel').textContent"),/Rasio 3:2 \(mendatar\)/);
 await click('[data-lembar-paket][value="8"]');assert.equal(await count('.lf-kosong'),8);assert.equal(await count('.lf-lembar'),3);
 // 2. Several photos at once fill the places in order; tidying puts each shape where it belongs.
 const eight=await photos(['mendatar',...Array(7).fill('tegak')]);await send_files('.gallery-upload input',eight);assert.equal(await count('.lf-kosong'),0);await until("document.querySelectorAll('[data-tak-pas]').length===2");
 await click('[data-lembar="rapikan"]');assert.equal(await count('[data-tak-pas]'),0);assert.match(await toast(),/pas dengan kotaknya/);
 // 3. Spares, swapping, cropping, replacing and removing.
 await send_files('.gallery-upload input',(await photos(['tegak','tegak'])).slice(0,2));assert.equal(await count('.lf-cadangan .lf-kotak'),2);const [first,spare]=[await source(0),await source(8)];
 await click('[data-lembar="pilih:0"]');await click('[data-lembar="tukar"]');await click('[data-lembar="pilih:8"]');assert.deepEqual([await source(0),await source(8)],[spare,first]);
 await click('[data-lembar="tutup"]');await click('[data-lembar="pilih:0"]');await fill('#lf-zoom','1.5');await fill('#lf-y','20');await fill('#lf-caption','Tertawa duluan');assert.match(await evaluate("document.querySelector('[data-lembar=\"pilih:0\"] img').style.cssText"),/50% 20%.*scale: 1\.5/);
 await click('[data-lembar="pilih:9"]');await send_files('.lf-ganti input',[eight[0]]);await click('[data-lembar="hapus"]');assert.equal(await count('.lf-cadangan .lf-kotak'),1);
 for(const width of [1280,390,320]){await viewport(width,900,width<500);await wait(150);await noOverflow(width);}await viewport(1280,940);console.log('PASS: packages, guide, spares, swap, crop, replace');
 // 4. Published: guests get the package, not the spares, with the crop the couple chose.
 await click('[data-action="save"]');await until("document.querySelector('#save-state').textContent==='Semua perubahan tersimpan'");const own=await evaluate("document.querySelector('#invitation-preview').getAttribute('src').split('/').at(-1)"),record=(await request('/api/admin/invitations/'+own)).data;
 assert.equal(record.draft.galleryPlan,8);assert.equal(record.draft.gallery.length,9);assert.deepEqual([record.draft.gallery[0].y,record.draft.gallery[0].zoom,record.draft.gallery[0].caption],[20,1.5,'Tertawa duluan']);assert.equal((await request('/api/admin/invitations/'+own+'/publish','POST',{revision:record.revision})).status,200);
 await viewport(390,844,true);await navigate('u/'+record.slug+'?scene=manual');await until("document.querySelector('.im')?.dataset.ready!==undefined");await click('#open-invitation');assert.equal(await count('[data-stop^=galeri]'),3);assert.equal(await count('[data-gallery]'),8);assert.match(await evaluate("document.querySelector('[data-gallery=\"0\"] img').style.cssText"),/50% 20%.*--zoom: ?1\.5/);
 // 5. The large view turns with a swipe, as in a photo app.
 await evaluate("document.querySelector('[data-gallery=\"0\"]').click()");await until("document.querySelector('#dialog-image').naturalWidth>0");assert.equal(await evaluate("getComputedStyle(document.querySelector('#dialog-image')).visibility"),'visible');await evaluate(`(()=>{const d=document.querySelector('#gallery-dialog'),t=x=>new Touch({identifier:1,target:d,clientX:x,clientY:400});d.dispatchEvent(new TouchEvent('touchstart',{touches:[t(300)],changedTouches:[t(300)]}));d.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[t(120)]}));})()`);
 assert.equal(await evaluate("document.querySelector('#gallery-counter').textContent"),'2 / 8');await evaluate("document.querySelector('#gallery-dialog').close()");console.log('PASS: published sheets and large view');
 // 6. A wish in the frame its writer chose.
 await fill('#name','Bu Ratna');await fill('#attendance','no');await fill('#message','Semoga rukun.');await click('[name=frame][value=bingkai-bintik]');await click('#rsvp-form [type=submit]');await until("document.querySelector('#form-feedback').textContent.length>5");
 const reply=(await request('/api/admin/invitations/'+own+'/responses')).data.responses.at(-1);assert.equal(reply.figure.kind,'bingkai-bintik');await request('/api/admin/invitations/'+own+'/responses','PATCH',{id:reply.id,visible:true});
 await navigate('u/'+record.slug+'?scene=manual');await until("document.querySelector('#wishes-list .wish')");assert.equal(await evaluate("document.querySelector('#wishes-list .wish').dataset.bingkai"),'bintik');console.log('PASS: framed wish');
 assert.deepEqual(errors,[]);console.log('PASS: no page errors');
}catch(error){console.error(error);if(errors.length)console.error(errors);process.exitCode=1;}
finally{ws.close();}
