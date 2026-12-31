import { normalizePortrait, portraitDemoAssets } from './portraits.js';
import { invitation } from './invitation.js';
import { escapeHTML } from './utils.js';
import { findTemplate, getTemplate } from './templates.js';
import { HELAT } from './helat.js';
export const route=location.pathname.match(/^\/(u|preview)\/([a-zA-Z0-9-]+)$/);
export const isLive=route?.[1]==='u';
export const isPreview=route?.[1]==='preview';
// Inside the photo editor this page shows the draft on the screen of the editor, saved or not.
export const studio=(()=>{try{return isPreview&&new URLSearchParams(location.search).has('foto')&&window.parent!==window?window.parent.fotoStudio||null:null;}catch{return null;}})();
export async function loadInvitation(){
  let data=structuredClone(invitation);
  if (!route) {
    const templateId = location.pathname.match(/^\/demo\/([a-z0-9-]+)$/)?.[1] || new URLSearchParams(location.search).get('preview');
    const template = templateId === null ? getTemplate() : findTemplate(templateId);
    if (!template) {
      document.querySelector('#app').innerHTML='<main class="invitation-error"><h1>Desain belum tersedia.</h1><p>Pilih template yang sudah siap digunakan dari katalog Aksara Invitation.</p><a class="button button-primary" href="/#katalog">Kembali ke katalog</a></main>';
      return null;
    }
    data.templateId=template.id;data.decoration=template.decoration;
    data.couple[0].name='Nadine';data.couple[0].fullName='Nadine Putri';
    data.couple[1].name='Arga';data.couple[1].fullName='Arga Pratama';
    if(template.id==='champagne-vows'){
      data.sections={gifts:true};data.giftIntro='Contoh tampilan rekening. Nomor di bawah adalah data simulasi, bukan untuk pembayaran.';
      data.accounts=[{bank:'BCA',number:'0000000000',holder:'CONTOH REKENING',qr:''},{bank:'Mandiri',number:'0000000000',holder:'CONTOH REKENING',qr:''}];
    }
    if(['immersive','peta','gulir'].includes(template.layout)){
      Object.assign(data.couple[0],{name:'Salma',nameArabic:'سلمى',fullName:'Salma Azzahra',family:'Putri pertama\nBapak Yusuf Hidayat & Ibu Halimah',portrait:{src:portraitDemoAssets[0],x:50,y:36,zoom:1}});
      Object.assign(data.couple[1],{name:'Faris',nameArabic:'فارس',fullName:'Faris Ramadhan',family:'Putra kedua\nBapak Hasan Basri & Ibu Aminah',portrait:{src:portraitDemoAssets[1],x:50,y:36,zoom:1}});
      data.gallery.forEach((photo,index)=>{photo.caption=['Buket yang ia rangkai sendiri.','Taman, sebelum tamu datang.','Sore itu, semua orang ikut merayakan.'][index]||photo.caption;});
      Object.assign(data.events[1],{start:'2027-06-20T18:30:00+07:00',end:'2027-06-20T21:00:00+07:00'});
      data.quote='Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. (QS. Ar-Rum: 21)';
      data.introduction='Dengan memohon rahmat Allah, kami mengundangmu hadir di hari pernikahan kami.';
      data.closingText='Kehadiran dan doamu sudah lebih dari cukup bagi kami. Sampai jumpa di hari itu.';
      data.sections={gifts:true};data.giftIntro='Contoh tampilan rekening. Nomor di bawah hanya simulasi, bukan untuk pembayaran.';
      data.accounts=[{bank:'BSI',number:'0000000000',holder:'CONTOH REKENING',qr:''}];
    }
    if(template.sheets){
      const {contoh,potretContoh}=await import('./photobox-contoh.js');
      Object.assign(data,contoh);data.couple.forEach((person,index)=>{person.portrait=potretContoh[index];});
    }
    if(template.layout==='gulir'){
      const {contoh,potretContoh}=await import(`./${template.id}-contoh.js`);
      Object.assign(data,contoh);data.couple.forEach((person,index)=>{person.portrait=potretContoh[index];});
    }
    if(template.layout==='acara')Object.assign(data,(await import(`./${template.id}-contoh.js`)).contoh);
    if(template.layout==='portrait'){
      data.couple[0].name='Alya';data.couple[0].fullName='Alya Putri';data.couple[1].name='Raka';data.couple[1].fullName='Raka Pratama';
      data.couple[0].portrait={src:portraitDemoAssets[0],x:8,y:42,zoom:1.05};
      data.couple[1].portrait={src:portraitDemoAssets[1],x:92,y:42,zoom:1.05};
    }
  }
  if(studio)data=studio.draft();
  else if(route){
    try{
      const response=await fetch(isLive?`/api/invitations/${route[2]}`:`/api/editor/invitations/${route[2]}`);
      const result=await response.json();if(!response.ok)throw new Error(result.error||'Undangan belum tersedia.');
      data=isLive?result:result.draft;
    }catch(error){document.querySelector('#app').innerHTML=`<main class="invitation-error"><h1>Undangan belum tersedia.</h1><p>${escapeHTML(error.message)}</p>${isPreview?'<a class="button button-primary" href="/masuk">Masuk untuk melihat draft</a>':''}</main>`;return null;}
  }
  data.couple.forEach((person,index)=>{person.portrait=normalizePortrait(person.portrait,index);});
  data.sections={quote:true,couplePhoto:true,countdown:true,calendar:true,map:true,story:true,gallery:true,music:true,rsvp:true,wishes:true,gifts:false,closing:true,...data.sections};
  data.couplePhoto??=data.gallery?.[0]?.src||'';
  data.coverPhoto??='';data.decoration??=getTemplate(data.templateId).decoration;data.accounts??=[];
  data.music??={src:'',volume:0.4,name:''};
  // Words of an event stay with a draft when its design changes, but only an event design shows them.
  if(getTemplate(data.templateId).layout==='acara')data.helat={...HELAT,...data.helat};else delete data.helat;
  if(studio)(await import('./foto-langsung.js')).siapkan(data);
  return data;
}
