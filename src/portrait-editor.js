import { getTemplate } from './templates.js';
import { escapeHTML as e } from './utils.js';
import { isFramed, normalizePortrait, portraitStyle } from './portraits.js';

export function portraitEditor(data, uploadBox) {
  const framed=isFramed(getTemplate(data.templateId).layout), order=framed?[0,1]:[1,0];
  return `<section class="portrait-editor${framed?' framed':''}" data-portrait-design="${e(getTemplate(data.templateId).id)}" aria-labelledby="portrait-editor-title"><h3 id="portrait-editor-title">Potret ${e(getTemplate(data.templateId).name)}</h3><p>${framed?`Foto setiap mempelai tampil di dalam ${({photobox:'cetakan foto dengan cap tanggal di pojoknya,',hanami:'jendela kayu bundar','sungai-nil':'cincin nama khas Mesir',kelir:'bingkai ukir lonjong, didampingi wayang',truntum:'bingkai ukir lonjong yang dihinggapi burung kepodang,',priangan:'pemidangan bordir lonjong, dengan siger di atas potret pertama dan bendo di atas potret kedua,',suntiang:'bingkai ukir lonjong, dengan suntiang emas di atas potret pertama dan saluak di atas potret kedua,','palang-pintu':'bingkai ukir lonjong, dengan siangko emas di atas potret pertama dan alpie di atas potret kedua,',walasuji:'bingkai lonjong berhias anggrek, dengan saloko emas di atas potret pertama dan songkok recca di atas potret kedua,','rwa-bhineda':'bingkai prada lonjong, dengan gelungan agung di atas potret pertama dan udeng di atas potret kedua,',kampung:'bingkai emas saat tamu menemui mempelai di pelaminan,',istana:'bingkai emas saat tamu menghadap putri dan pangeran di singgasana,'})[data.templateId]||'bingkai lengkung'} dengan warna aslinya. Pilih foto yang wajahnya terlihat jelas, dengan ruang kosong di atas kepala.`:'Upload foto masing-masing mempelai. Foto pasangan tampil hitam-putih di desain ini; file asli tetap tersimpan. Gunakan foto tegak dengan wajah terlihat jelas.'}</p><div class="portrait-editor-grid">${order.map((index)=>{
    const person=data.couple[index], p=normalizePortrait(person.portrait,index,framed);
    return `<article class="portrait-editor-card"><h4>${framed?(index===0?'Bingkai pertama':'Bingkai kedua'):index===1?'Sisi kiri':'Sisi kanan'} · ${e(person.name)}</h4>${uploadBox(`couple.${index}.portrait.src`,'Foto '+person.name)}<div class="portrait-crop-preview" data-portrait-preview="${index}" style="${portraitStyle(p)}">${p.src?`<img src="${e(p.src)}" alt="Pratinjau potongan foto ${e(person.name)}"/>`:'<span>Upload foto untuk mengatur potongan.</span>'}</div><p class="portrait-crop-help">${framed?'Letakkan wajah di tengah, sedikit di atas garis tengah. Periksa juga preview HP setelah disimpan.':'Geser wajah mendekati tepi luar untuk efek separuh potret. Periksa juga preview HP setelah disimpan.'}</p>${[['x','Geser horizontal',0,100,1],['y','Geser vertikal',0,100,1],['zoom','Perbesar foto',1,2,.05]].map(([key,label,min,max,step])=>`<div class="studio-field"><label for="portrait-${index}-${key}">${label} <output data-portrait-value="${index}-${key}">${key==='zoom'?Math.round(p[key]*100)+'%':Math.round(p[key])+'%'}</output></label><input id="portrait-${index}-${key}" type="range" data-field="couple.${index}.portrait.${key}" value="${p[key]}" min="${min}" max="${max}" step="${step}" ${p.src?'':'disabled'}/></div>`).join('')}</article>`;
  }).join('')}</div></section>`;
}
export function updatePortraitPreview(root,data) {
  data.couple.forEach((person,index)=>{
    const p=normalizePortrait(person.portrait,index),box=root.querySelector(`[data-portrait-preview="${index}"]`);
    if(!box)return;
    box.style.cssText=portraitStyle(p);
    ['x','y','zoom'].forEach(key=>{root.querySelector(`[data-portrait-value="${index}-${key}"]`).textContent=Math.round(p[key]*(key==='zoom'?100:1))+'%';});
  });
}
