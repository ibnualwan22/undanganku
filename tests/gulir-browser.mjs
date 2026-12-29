// Run against a separate test server, never the live data directory.
// See README for an isolated local server command (no production credentials).
// Start Chromium with --remote-debugging-port=9222, then: node tests/gulir-browser.mjs [admin|tamu] [truntum|priangan|suntiang|palang-pintu|walasuji|rwa-bhineda|ragi-hotang|lamiang|lentera-ramadhan]
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const project=resolve(import.meta.dirname,'..'), output=resolve(project,'test-results'), args=process.argv.slice(2), only=args.find(word=>/^(admin|tamu)$/.test(word))||'';
// What each adat puts on the cover, on the horizon, where its birds come down (how many, and how far below the top of the frame), and the
// shape of the couple's photo where it is not 2:3.
const ADAT={truntum:{gate:'gapura',home:'joglo',perch:['.gl-orang-0','.k-oval',1,0],last:'Dari sini'},priangan:{gate:'kujang',home:'imah',perch:['.gl-bingkai-persegi','.k-persegi',2,.052],last:'Kabutnya'},suntiang:{gate:'rumah',home:'ngarai',perch:['.gl-bingkai-persegi','.k-persegi',2,.172],last:'Dari sini'},'palang-pintu':{gate:'pintu',home:'rumah',perch:['.gl-bingkai-persegi','.k-persegi',2,.125],last:'Sore',couple:3/4},walasuji:{gate:'gerbang',home:'karst',perch:['.gl-bingkai-persegi','.k-persegi',2,.21],last:'Sore terakhir'},'rwa-bhineda':{gate:'candi',home:'kori',perch:['.gl-bingkai-persegi','.k-persegi',2,.205],last:'Menunggu'},'ragi-hotang':{gate:'kartu',home:'rumah',last:'Ulos',couple:3/4},lamiang:{gate:'gapura',home:'matahari',last:'Airnya surut'},'lentera-ramadhan':{gate:'gerbang',home:'masjid',perch:['.gl-bingkai-persegi','.k-persegi',2,.016],last:'Menunggu'}};
const DESIGNS=args.filter(word=>ADAT[word]);if(!DESIGNS.length)DESIGNS.push(...Object.keys(ADAT));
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
async function until(expression,tries=100){for(let i=0;i<tries;i++){if(await evaluate(expression))return;await wait(100);}throw new Error('Timeout: '+expression);}
async function viewport(width,height,mobile=false){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});}
async function motion(value){await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});}
async function navigate(path=''){await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:base+'/'+path});await until("location.href!=='about:blank'&&document.readyState==='complete'");await evaluate('document.fonts.ready');await wait(400);}
async function click(selector){await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);await wait(150);}
async function fill(selector,value){await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));})()`);}
async function upload(selector,path){const {root}=await send('DOM.getDocument');const {nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector});await send('DOM.setFileInputFiles',{nodeId,files:[path]});await wait(100);await until("!document.querySelector('#editor-fieldset').disabled");await wait(200);}
async function noOverflow(width){const actual=await evaluate('document.documentElement.scrollWidth');assert.ok(actual<=width,`overflow ${actual} > ${width}`);}
const request=async(path,method='GET',body)=>evaluate(`(async()=>{const session=await(await fetch('/api/session')).json();const response=await fetch(${JSON.stringify(path)},{method:${JSON.stringify(method)},headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf||''},${body===undefined?'':`body:JSON.stringify(${JSON.stringify(body)}),`}});return {status:response.status,data:await response.json()};})()`);
const count=selector=>evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`), text=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).textContent`);
const goTo=selector=>evaluate(`window.scrollTo(0,document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().top+scrollY-innerHeight*.12)`);
const active=()=>evaluate("document.querySelector('.gl-slide[data-aktif]').dataset.gallery");
const swipe=by=>evaluate(`(()=>{const el=document.querySelector('.gl-slide-wadah'),at=document.querySelector('.gl-slide[data-aktif]'),fire=(type,x)=>(type==='pointerdown'?at:window).dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:x,clientY:300}));fire('pointerdown',200);fire('pointerup',${200}+${by});at.click();})()`);

async function guest(id){
 const {gate,home,perch,last,couple=2/3}=ADAT[id],[place,frame,birds,rail]=perch||['.gl-orang-0'];await motion('no-preference');await viewport(390,844,true);
 // The demos share one storage, so a wish left by the design before this one has to go first.
 await navigate(`demo/${id}`);await evaluate('localStorage.clear()');await navigate(`demo/${id}?to=Bu%20Ratna`);
 // 1. The cover draws itself, then lets the guest in.
 await until("document.querySelector('.gl-sampul')?.dataset.siap!==undefined");assert.equal(await text('#guest-name'),'Bu Ratna');assert.equal(await count('.gl-nama-baris[data-ada]'),2);await until("document.querySelector('.gl-sampul .k-"+gate+"').classList.contains('jadi')");await noOverflow(390);
 await click('#open-invitation');await until("document.querySelector('.gl-sampul').dataset.tutup!==undefined");await until("document.querySelector('.k-"+home+"').classList.contains('jadi')");
 // 2. Pieces wait until the guest reaches them, and then come in one after another.
 assert.equal(await count('.gl-hadir [data-ada]'),0);assert.equal(await count('.gl-pembuka [data-saat][data-ada]'),0);
 await evaluate('window.scrollTo(0,innerHeight*.9)');await until(perch?"document.querySelectorAll('.gl-pembuka .k-burung[data-ada]').length===2":"document.querySelectorAll('.gl-pembuka [data-saat].jadi').length>5");
 await evaluate(`window.waktuAda=[];new MutationObserver(list=>list.forEach(item=>waktuAda.push(performance.now()))).observe(document.querySelector('.gl-mempelai'),{subtree:true,attributeFilter:['data-ada']})`);
 await goTo(place);await until(perch?`document.querySelectorAll('${place} .k-burung.jadi').length===${birds}`:`document.querySelectorAll('${place} .k:not(.jadi)').length===0`);const spread=await evaluate('waktuAda.at(-1)-waktuAda[0]');assert.ok(spread>900,`pieces came in within ${spread} ms`);
 if(perch)assert.ok(await evaluate("(()=>{const f=document.querySelector('"+place+" "+frame+"').getBoundingClientRect(),b=document.querySelector('"+place+" .k-burung').getBoundingClientRect();return Math.abs(b.bottom-f.top-f.height*"+rail+")<b.height*.35})()"),'the bird stands on the frame');
 // 3. The named ratios are the ratios of the places.
 for(const [selector,ratio] of [['.gl-slide',2/3],['.k-persegi .gl-foto',couple],['.k-oval .gl-foto',2/3],['.gl-foto-babak',4/3]]){const [w,h]=await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});return [el.offsetWidth,el.offsetHeight]})()`);assert.ok(Math.abs(w/h-ratio)<.03,`${selector} ${w}x${h}`);}console.log(`PASS ${id}: cover, entrances, places`);
 // 4. One big photo that changes by itself, can be held still, swiped, picked and enlarged.
 await goTo('#gl-layar');await until("document.querySelector('.gl-layar').hasAttribute('data-jalan')");assert.equal(await active(),'0');await until("document.querySelector('.gl-slide[data-aktif]').dataset.gallery==='1'");
 await click('.gl-jeda');assert.equal(await evaluate("document.querySelector('.gl-jeda').getAttribute('aria-pressed')"),'true');const held=await active();await wait(5200);assert.equal(await active(),held);
 await swipe(-120);await until("document.querySelector('.gl-slide[data-aktif]').dataset.gallery==='2'");assert.equal(await evaluate("document.querySelector('#gallery-dialog').open"),false,'a swipe does not open the photo');await swipe(120);await until("document.querySelector('.gl-slide[data-aktif]').dataset.gallery==='1'");
 await click('.gl-kecil button:last-child');await until("document.querySelector('.gl-slide[data-aktif]').dataset.gallery==='4'");await until("document.querySelector('.gl-keterangan').textContent.startsWith('"+last+"')");assert.equal(await count('.gl-slide:not([inert])'),1);
 await click('.gl-slide[data-aktif]');await until("document.querySelector('#gallery-dialog').open");assert.equal(await text('#gallery-counter'),'5 / 5');await evaluate("document.querySelector('#gallery-dialog').close()");console.log(`PASS ${id}: gallery`);
 // 5. The menu, a wish that becomes a flower, and starting again.
 await click('.mobile-nav a[href="#acara"]');await until("document.querySelector('.mobile-nav a.active')?.hash==='#acara'");await click('.mobile-nav a[href="#rsvp"]');await until("document.querySelector('.mobile-nav a.active')?.hash==='#rsvp'");
 if(await count('.pp-bikin')){const box=()=>evaluate("document.querySelector('#message').value");await fill('#message','Dari Bu Ratna.');await click('.pp-bikin');const first=await box();assert.match(first,/^Dari Bu Ratna\.\n\n(.+\n){3}.+$/);await click('.pp-bikin');const second=await box();assert.match(second,/^Dari Bu Ratna\.\n\n(.+\n){3}.+$/);assert.notEqual(second,first,'another pantun takes the place of the one before');}
 if(id==='ragi-hotang'){const box=()=>evaluate("document.querySelector('#message').value");await fill('#message','Dari Bu Ratna.');await click('.rh-umpasa');const first=await box();assert.match(first,/^Dari Bu Ratna\.\n\n(.+\n){4}\(.+\)$/);await click('.rh-umpasa');const second=await box();assert.match(second,/^Dari Bu Ratna\.\n\n(.+\n){4}\(.+\)$/);assert.notEqual(second,first,'another umpasa takes the place of the one before');}
 const wishes=await count('#wishes-list .wish');await fill('#name','Bu Ratna');await fill('#attendance','no');await fill('#message','Semoga rukun.');await click('#rsvp-form [type=submit]');await until("document.querySelector('#form-feedback').textContent.length>5");await goTo('#gl-kain');await until("document.querySelectorAll('#gl-kain [data-mekar]').length==="+(wishes+1));assert.equal(await text('#wishes-list .wish'),await evaluate("[...document.querySelectorAll('#wishes-list .wish')].find(el=>el.textContent.includes('Semoga rukun.')).textContent"));
 // The ship only carries the name of a guest who is coming, and only changes it where the guest can see it.
 if(id==='walasuji'){const flag=name=>until(`document.querySelector('.ws-ular b').textContent===${JSON.stringify(name)}&&!document.querySelector('.ws-ular').hasAttribute('data-turun')`);await fill('#name','Bu Ratna');await fill('#attendance','yes');await wait(1800);assert.equal(await text('.ws-ular b'),'Kami tunggu');await goTo('.ws-pelabuhan');await flag('Bu Ratna');await fill('#attendance','no');await flag('Kami tunggu');}
 // The board waits for the guest to look at it, and then the kulkul is struck.
 if(id==='rwa-bhineda'){const board=name=>until(`document.querySelector('.rb-tulisan').textContent===${JSON.stringify(name)}`);await goTo('#rsvp-form');await wait(400);await fill('#name','Bu Ratna');await fill('#attendance','yes');await goTo('.gl-hadir');await until("document.querySelector('.rb-kulkul').dataset.pukul!==undefined");await board('Bu Ratna');await fill('#attendance','no');await board('Kami tunggu');}
 if(id==='lentera-ramadhan'){const board=name=>until(`document.querySelector('.lr-tulisan').textContent===${JSON.stringify(name)}`);await goTo('#rsvp-form');await wait(400);await fill('#name','Bu Ratna');await fill('#attendance','yes');await goTo('.gl-hadir');await until("document.querySelector('.lr-kentongan').dataset.pukul!==undefined");await board('Bu Ratna');await fill('#attendance','no');await board('Ahlan wa Sahlan');}
 // The name is written on the board once the guest sees it again, and rice is thrown for it.
 if(id==='ragi-hotang'){const board=name=>until(`document.querySelector('.rh-tulisan').textContent===${JSON.stringify(name)}`);await goTo('#rsvp-form');await wait(400);await fill('#name','Bu Ratna');await fill('#attendance','yes');await wait(300);assert.equal(await text('.rh-tulisan'),'Kami tunggu');await goTo('.gl-hadir');await until("document.querySelectorAll('.rh-butir').length>30");await board('Bu Ratna');await until("document.querySelectorAll('.rh-butir').length===0");await fill('#attendance','no');await board('Kami tunggu');}
 // One bead is strung for a guest who comes, and the name stands on the board once the guest sees it again. The order of the ceremony is under the first event.
 if(id==='lamiang'){assert.deepEqual(await evaluate("[...document.querySelectorAll('.gl-satu-acara')].map(el=>el.querySelectorAll('.lm-urutan li').length)"),[4,0]);const board=name=>until(`document.querySelector('.lm-tulisan').textContent===${JSON.stringify(name)}&&!document.querySelector('.lm-untai-tamu').hasAttribute('data-ganti')`);await goTo('#rsvp-form');await wait(400);await fill('#name','Bu Ratna');await fill('#attendance','yes');await goTo('.gl-hadir');await board('Bu Ratna');await fill('#attendance','no');await board('Kami tunggu');}
 await evaluate('window.scrollTo(0,document.documentElement.scrollHeight)');await until("document.querySelectorAll('.gl-penutup [data-masuk]:not([data-ada])').length===0");await click('.gl-penutup a[href="#cover"]');await until("document.querySelector('#invitation-content').hidden&&scrollY===0");await click('#open-invitation');await until("!document.querySelector('#invitation-content').hidden");console.log(`PASS ${id}: menu, wish, start again`);
 // 6. Small, common and wide screens; and without motion everything is simply there.
 for(const [width,height,mobile] of [[320,568,true],[412,915,true],[768,1024,true],[1280,800,false]]){await viewport(width,height,mobile);await wait(250);await noOverflow(width);}
 await motion('reduce');await viewport(390,844,true);await navigate(`demo/${id}#galeri`);await until("document.querySelector('.gl-sampul')?.dataset.siap!==undefined");await click('#open-invitation');await goTo('#gl-layar');await until("document.querySelectorAll('.gl-galeri [data-masuk]:not(.jadi)').length===0");await wait(300);assert.equal(await evaluate("document.querySelector('.gl-layar').hasAttribute('data-jalan')"),false);console.log(`PASS ${id}: sizes and reduced motion`);
}

async function admin(id){
 await motion('reduce');await viewport(1280,940);await navigate('');assert.equal(await count(`a[href="/demo/${id}"]`)>0,true);await navigate('admin');
 const storage=await evaluate("fetch('/api/session').then(response=>response.json())");assert.equal(storage.database.provider,'json','Only use isolated local JSON data for browser tests');assert.equal(storage.storage.provider,'local');
 if(await evaluate("!!document.querySelector('#auth-user')")){await fill('#auth-user','admin');await fill('#auth-password','local-browser-test-password');await click('#auth-form button');}
 await until("!!document.querySelector('[data-action=new]')");await click('[data-action="new"]');await click(`[data-template="${id}"]`);await until("document.querySelector('.credentials-dialog')?.open");await click('[data-close-credentials]');
 // 1. The editor says which shape every photo needs, and has room for a photo with each story.
 await click('[data-tab="photos"]');await phone();assert.deepEqual(await places(),['berdua','potret-0','potret-1']);for(const at of await places()){await place(at);assert.match(await text('.foto-rasio b'),at==='berdua'&&ADAT[id].couple?/Rasio 3:4 \(tegak\)/:/Rasio 2:3 \(tegak\)/);}
 const make=async(name,w,h,hue)=>{const data=await evaluate(`(()=>{const c=document.createElement('canvas');[c.width,c.height]=[${w},${h}];const x=c.getContext('2d');x.fillStyle='hsl(${hue} 60% 50%)';x.fillRect(0,0,${w},${h});return c.toDataURL('image/jpeg').split(',')[1];})()`),path=resolve(output,name+'.jpg');await writeFile(path,Buffer.from(data,'base64'));return path;};
 const tall=await make('gulir-tegak',200,300,20),wide=await make('gulir-lebar',400,300,200);await place('potret-0');await upload('[data-upload="couple.0.portrait.src"]',tall);await place('berdua');await upload('[data-upload="couplePhoto"]',tall);await upload('[data-upload="gallery"]',tall);await upload('[data-upload="gallery"]',wide);await phone();assert.equal((await places()).filter(at=>at.startsWith('galeri-')).length,2);
 await click('[data-tab="story"]');await click('[data-add="story"]');await fill('[data-field="story.0.title"]','Satu payung');await fill('[data-field="story.0.text"]','Hujan sore itu.');
 await click('[data-tab="photos"]');await phone();await place('cerita-0');assert.match(await text('.foto-rasio b'),/4:3 \(mendatar\)/);await upload('[data-upload="story.0.photo"]',wide);assert.equal(await evaluate("document.querySelector('#foto-layar').contentDocument.querySelector('[data-tempat=cerita-0]').getAttribute('src').startsWith('data:')"),false);
 for(const width of [1280,390,320]){await viewport(width,900,width<500);await wait(150);await noOverflow(width);}await viewport(1280,940);
 // 2. Published: the guest sees those photos.
 await click('[data-tab="sections"]');await evaluate("(()=>{const el=document.querySelector('[data-field=\"sections.story\"]');if(el&&!el.checked)el.click();const g=document.querySelector('[data-field=\"sections.gallery\"]');if(g&&!g.checked)g.click();})()");
 // Only Rwa Bhineda has a leak, and only there can it be left out.
 assert.equal(await count('[data-field="sections.leak"]'),id==='rwa-bhineda'?1:0);if(id==='rwa-bhineda'){assert.equal(await evaluate("document.querySelector('[data-field=\"sections.leak\"]').checked"),true);await click('[data-field="sections.leak"]');}
 // Only Lamiang lists the order of the adat ceremony. Both the list and its lines are the couple's to change.
 assert.equal(await count('[data-field="sections.rites"]'),id==='lamiang'?1:0);if(id==='lamiang'){assert.equal(await evaluate("document.querySelector('[data-field=\"sections.rites\"]').checked"),true);await click('[data-tab="events"]');assert.match(await evaluate("document.querySelector('[data-field=rites]').value"),/^Lawang Sakepeng: .+\nMamapas: /);await fill('[data-field=rites]','Lawang Sakepeng: Di halaman rumah.\nDoa bersama');}else{await click('[data-tab="events"]');assert.equal(await count('[data-field=rites]'),0);}
 await click('[data-action="save"]');await until("document.querySelector('#save-state').textContent==='Semua perubahan tersimpan'");const own=await evaluate("document.querySelector('#invitation-preview').getAttribute('src').split('/').at(-1)"),record=(await request('/api/admin/invitations/'+own)).data;
 const photo=record.draft.story.at(-1).photo;assert.match(photo,/^\/uploads\//);assert.equal((await request('/api/admin/invitations/'+own+'/publish','POST',{revision:record.revision})).status,200);
 await viewport(390,844,true);await navigate('u/'+record.slug);await until("document.querySelector('.gl-sampul')?.dataset.siap!==undefined");await click('#open-invitation');await wait(300);assert.equal(await count('.gl-slide'),2);assert.equal(await evaluate("document.querySelector('.gl-foto-babak img').getAttribute('src')"),photo);assert.equal(await count('.gl-bingkai-persegi'),1);assert.equal(await count('.gl-orang-1 .gl-bingkai'),0);await noOverflow(390);if(id==='rwa-bhineda'){assert.equal(await count('.k-leak'),0);assert.equal(await count('.k-barong')>0,true);}if(id==='lamiang')assert.deepEqual(await evaluate("[...document.querySelectorAll('.lm-urutan li')].map(el=>el.textContent)"),['Lawang SakepengDi halaman rumah.','Doa bersama']);console.log(`PASS ${id}: admin, story photo, published page`);
}
// The photo editor shows the real invitation in a phone; every photo has a button in the strip above it.
const phone=()=>until("!!document.querySelector('.foto-telepon:not([data-memuat])')"),place=async id=>{await click(`[data-foto-pilih="${id}"]`);await phone();},places=()=>evaluate("[...document.querySelectorAll('[data-foto-pilih]')].map(el=>el.dataset.fotoPilih)");
try{
 await mkdir(output,{recursive:true});await send('Page.enable');await send('Runtime.enable');await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Page.bringToFront');
 for(const id of DESIGNS){if(only!=='admin')await guest(id);if(only!=='tamu')await admin(id);}
 assert.deepEqual(errors,[]);console.log('PASS: no page errors');
}catch(error){console.error(error);if(errors.length)console.error(errors);process.exitCode=1;}
finally{ws.close();}
