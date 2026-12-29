// Run against a separate test server, never the live data directory.
// See README for an isolated local server command (no production credentials).
// Start Chromium with --remote-debugging-port=9222, then: node tests/champagne-browser.mjs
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
async function evaluate(expression){const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true}).catch(error=>{throw new Error(error.message+' | '+expression.slice(0,350));});if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result.value;}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(expression){for(let i=0;i<80;i++){if(await evaluate(expression))return;await wait(100);}throw new Error('Timeout: '+expression);}
async function viewport(width,height,mobile=false){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});}
async function navigate(path=''){await send('Page.navigate',{url:base+'/'+path});await wait(350);await until("document.readyState==='complete'");await evaluate('Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,3000))])');await wait(450);}
async function screenshot(name){const result=await send('Page.captureScreenshot',{format:'png'});await writeFile(resolve(output,name+'.png'),Buffer.from(result.data,'base64'));}
async function click(selector){await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);await wait(150);}
async function fill(selector,value){await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));})()`);}
async function noOverflow(width){const actual=await evaluate('document.documentElement.scrollWidth');assert.ok(actual<=width,`overflow ${actual} > ${width}`);}
const request=async(path,method='GET',body)=>evaluate(`(async()=>{const session=await(await fetch('/api/session')).json();const response=await fetch(${JSON.stringify(path)},{method:${JSON.stringify(method)},headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf||''},${body===undefined?'':`body:JSON.stringify(${JSON.stringify(body)}),`}});return {status:response.status,data:await response.json()};})()`);
try{
 await mkdir(output,{recursive:true});await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.clearBrowserCookies');
 await viewport(1280,940);await navigate('demo/champagne-vows');await until("document.body.dataset.template==='champagne-vows'");
 assert.equal(await evaluate("getComputedStyle(document.querySelector('.cover')).backgroundColor"),'rgb(245, 240, 229)');
 assert.equal(await evaluate("document.querySelectorAll('.mono-portrait img').length"),2);
 assert.equal(await evaluate("document.querySelectorAll('.mono-portrait figcaption,.mono-portrait-fallback').length"),0);await noOverflow(1280);await screenshot('champagne-desktop');
 for(const width of [390,320]){await viewport(width,844,true);await navigate('demo/champagne-vows?to=Bapak%20Budi%20%26%20Keluarga');await noOverflow(width);assert.ok(await evaluate("document.querySelector('.guest-card').textContent.includes('Bapak Budi & Keluarga')"));if(width===390)await screenshot('champagne-mobile');}
 await viewport(1280,940);await navigate('demo/champagne-vows');await click('#open-invitation');await until("document.body.classList.contains('mono-opened')");await wait(1100);
 await evaluate("document.querySelector('#hadiah').scrollIntoView({behavior:'instant'})");await wait(1000);await until("[...document.querySelectorAll('.bank-logo')].every(img=>img.complete&&img.naturalWidth>0)");
 assert.equal(await evaluate("getComputedStyle(document.querySelector('.bank-logo')).filter"),'none');await screenshot('champagne-gifts');
 console.log('PASS: new theme, portraits, guest names, colour logos, scroll and mobile dimensions');
 await navigate();await until("document.querySelectorAll('.design-card').length==="+availableTemplates.length);assert.equal(await evaluate("document.querySelector('a[href=\"/demo/champagne-vows\"]')!==null"),true);
 await navigate('admin');await until("document.querySelector('#auth-form')!==null");await fill('#auth-user','admin');await fill('#auth-password','local-browser-test-password');await click('#auth-form button');await until("document.querySelector('[data-action=\"new\"]')!==null");
 await click('[data-action="new"]');assert.equal(await evaluate("document.querySelectorAll('.template-option').length"),availableTemplates.length+1,'every design, and one made to order');await click('[data-template="champagne-vows"]');await until("document.querySelector('.credentials-dialog')?.open");await click('[data-close-credentials]');
 assert.equal(await evaluate("document.querySelector('#invitation-template').value"),'champagne-vows');
 await click('[data-tab="photos"]');await until("!!document.querySelector('.foto-telepon:not([data-memuat])')");assert.equal(await evaluate("document.querySelectorAll('[data-foto-pilih]').length"),4);
 await click('[data-tab="gifts"]');await click('[data-add="accounts"]');await fill('#bank-0','bca');await fill('#f-accounts-0-number','001234567890');await fill('#f-accounts-0-holder','Pasangan Contoh');
 await until("document.querySelector('[data-bank-preview=\"0\"] img')?.naturalWidth>0");assert.equal(await evaluate("document.querySelector('#bank-custom-0').disabled"),true);
 await fill('#bank-0','bsi');await until("document.querySelector('[data-bank-preview=\"0\"] img')?.naturalWidth>0");
 await click('[data-add="accounts"]');await fill('#bank-1','other');await fill('#bank-custom-1','Bank Lokal Keluarga');await fill('#f-accounts-1-number','000112233445');await fill('#f-accounts-1-holder','Pasangan Contoh');
 await click('[data-action="save"]');await until("document.querySelector('#save-state').textContent==='Semua perubahan tersimpan'");await screenshot('champagne-admin-banks');
 const ownId=await evaluate("document.querySelector('#invitation-preview').getAttribute('src').split('/').at(-1)");
 await viewport(390,844,true);await navigate('preview/'+ownId);await until("document.body.dataset.template==='champagne-vows'");
 assert.equal(await evaluate("document.querySelectorAll('.mono-portrait,.mono-portrait-fallback,.mono-portrait figcaption').length"),0);await noOverflow(390);await screenshot('champagne-no-photo-mobile');
 await viewport(1280,940);await navigate('preview/'+ownId);await until("document.body.dataset.template==='champagne-vows'");
 assert.equal(await evaluate("document.querySelectorAll('.mono-portrait,.mono-portrait-fallback,.mono-portrait figcaption').length"),0);await noOverflow(1280);await screenshot('champagne-no-photo-desktop');
 let record=(await request('/api/admin/invitations/'+ownId)).data;
 assert.deepEqual(record.draft.accounts.map(item=>item.bank),['BSI','Bank Lokal Keluarga']);assert.equal(record.draft.accounts[0].number,'001234567890');
 record.draft.couple[0].name='Alya';record.draft.couple[0].fullName='Alya Putri';record.draft.couple[1].name='Raka';record.draft.couple[1].fullName='Raka Pratama';
 record.draft.couple[0].portrait={src:'/assets/monochrome-bride.webp',x:8,y:42,zoom:1.05};record.draft.couple[1].portrait={src:'/assets/monochrome-groom.webp',x:92,y:42,zoom:1.05};
 record.draft.sections.gifts=true;record.draft.events[0].mapEmbed='';
 record=(await request('/api/admin/invitations/'+ownId,'PUT',record)).data;
 assert.equal((await request('/api/admin/invitations/'+ownId+'/publish','POST',{revision:record.revision})).status,200);
 console.log('PASS: admin bank edits persisted and published');
 // A local iframe isolates map colour styling from the external Google service.
 await navigate('u/'+record.slug);await click('#open-invitation');await wait(1100);await evaluate("(()=>{const frame=document.createElement('iframe');frame.className='event-map';frame.srcdoc='<body style=\"background:#deedcd;color:#3479ae\">Map colour fixture</body>';document.querySelector('.event-card').append(frame);})()");
 assert.equal(await evaluate("(()=>{let el=document.querySelector('.event-map');while(el){if(getComputedStyle(el).filter!=='none')return false;el=el.parentElement;}return true;})()"),true);
 assert.equal(await evaluate("getComputedStyle(document.querySelector('.mono-portrait img')).filter"),'grayscale(1)');
 await evaluate("document.querySelector('#hadiah').scrollIntoView({behavior:'instant'})");await wait(1000);await until("document.querySelector('.bank-logo').naturalWidth>0");assert.equal(await evaluate("getComputedStyle(document.querySelector('.bank-logo')).filter"),'none');
 // Headless WSL has no OS clipboard: verify the exact text sent to its platform API.
 await evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copiedAccount=text;}}})");
 await click('[data-copy-account]');assert.equal(await evaluate('window.copiedAccount'),'001234567890');assert.ok(await evaluate("document.querySelector('#toast').textContent.toLowerCase().includes('disalin')"));await viewport(390,844,true);await evaluate("document.querySelector('#hadiah').scrollIntoView({behavior:'instant'})");await wait(950);await noOverflow(390);await screenshot('champagne-live-banks-mobile');
 console.log('PASS: live colours and copy account');
 // Ensure the existing monochrome style remains distinct while bank logos retain colour.
 record.draft.templateId='monochrome-vows';record=(await request('/api/admin/invitations/'+ownId,'PUT',{...record,revision:record.revision+1})).data;
 assert.ok(record.draft);await navigate('preview/'+ownId);assert.equal(await evaluate("getComputedStyle(document.querySelector('.cover')).backgroundColor"),'rgb(16, 16, 16)');assert.equal(await evaluate("document.querySelectorAll('.mono-portrait figcaption').length"),2);assert.equal(await evaluate("getComputedStyle(document.querySelector('.bank-logo')).filter"),'none');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await navigate('demo/champagne-vows');assert.equal(await evaluate("getComputedStyle(document.querySelector('.reveal')).opacity"),'1');
 await send('Emulation.setEmulatedMedia',{features:[]});assert.deepEqual(errors,[]);console.log('PASS: bank dropdown/switch/custom legacy values, leading zeros, save/publish, map colours, original monochrome and reduced motion');
}finally{ws.close();}
