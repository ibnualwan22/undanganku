import { escapeHTML as e } from './utils.js';

// Bank names remain plain strings in existing drafts; logos are never accepted
// from customer URLs. This lookup also recognises previously typed bank names.
export const banks=[
 {id:'bca',name:'BCA',aliases:['Bank BCA','Bank Central Asia']},
 {id:'bri',name:'BRI',aliases:['Bank BRI','Bank Rakyat Indonesia']},
 {id:'bni',name:'BNI',aliases:['Bank BNI','Bank Negara Indonesia','BNI 46']},
 {id:'mandiri',name:'Mandiri',aliases:['Bank Mandiri']},
 {id:'bsi',name:'BSI',aliases:['Bank BSI','Bank Syariah Indonesia']},
 {id:'btn',name:'BTN',aliases:['Bank BTN','Bank Tabungan Negara']},
 {id:'cimb',name:'CIMB Niaga',aliases:['CIMB','Bank CIMB Niaga']},
 {id:'permata',name:'Permata Bank',aliases:['Permata','Bank Permata','PermataBank']},
].map(bank=>({...bank,logo:'/assets/banks/'+bank.id+'.svg'}));
const normalized=value=>String(value||'').trim().toLowerCase().replace(/[^a-z0-9]/g,'');
export function findBank(value){const key=normalized(value);return banks.find(bank=>[bank.id,bank.name,...bank.aliases].some(alias=>normalized(alias)===key));}
export function bankLogo(value){const bank=findBank(value);return bank?`<span class="bank-logo-frame"><img class="bank-logo" src="${bank.logo}" alt="Logo ${e(bank.name)}" width="144" height="52" loading="lazy"/></span>`:'';}
export function bankField(account,index){
 const bank=findBank(account.bank),custom=!!account.bank&&!bank;
 return `<div class="studio-field bank-field"><label for="bank-${index}">Bank tujuan <span>*</span></label><select id="bank-${index}" data-bank-select="${index}" required><option value="" ${!account.bank?'selected':''} disabled>Pilih bank</option>${banks.map(item=>`<option value="${item.id}" ${item.id===bank?.id?'selected':''}>${e(item.name)}</option>`).join('')}<option value="other" ${custom?'selected':''}>Bank lainnya</option></select><div class="bank-selection-preview" data-bank-preview="${index}" aria-live="polite">${bankLogo(account.bank)}</div><div class="bank-custom-field" ${custom?'':'hidden'}><label for="bank-custom-${index}">Nama bank lainnya</label><input id="bank-custom-${index}" data-field="accounts.${index}.bank" value="${custom?e(account.bank):''}" maxlength="80" ${custom?'required':'disabled'}/></div></div>`;
}
