import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { banks,findBank,bankField,bankLogo } from '../src/banks.js';
import { newInvitation,validateInvitation,publicInvitation } from '../server/schema.mjs';

test('existing bank aliases resolve logos without rewriting custom accounts',()=>{
 assert.equal(findBank(' Bank BCA ').id,'bca');assert.equal(findBank('Bank Syariah Indonesia').id,'bsi');assert.equal(findBank('PERMATABANK').id,'permata');assert.equal(findBank('Bank Lokal Keluarga'),undefined);
 const legacy={bank:'Bank Lokal Keluarga',number:'001234567890',holder:'Nama Pemilik',qr:''};
 const draft=newInvitation('champagne-test','champagne-vows');draft.accounts=[legacy];draft.sections.gifts=true;
 const saved=validateInvitation(draft,draft.id);assert.equal(saved.templateId,'champagne-vows');assert.equal(saved.decoration,'');assert.deepEqual(publicInvitation(saved).accounts,[legacy]);
 assert.match(bankField(legacy,0),/value="other" selected/);assert.match(bankField(legacy,0),/value="Bank Lokal Keluarga"/);
 assert.equal(bankLogo('<img src=x onerror=alert(1)>'),'');assert.ok(!bankField({...legacy,bank:'<script>alert(1)</script>'},0).includes('<script>'));
});
test('every selectable bank has a local standalone logo without active or external content',async()=>{
 assert.equal(banks.length,8);assert.equal(new Set(banks.map(bank=>bank.id)).size,banks.length);
 for(const bank of banks){const svg=await readFile(new URL('../public'+bank.logo,import.meta.url),'utf8');assert.match(svg,/<svg/);assert.doesNotMatch(svg,/<script|<foreignObject|\son\w+\s*=|(?:xlink:)?href=["'](?:https?:|data:|javascript:)/i);assert.match(bankLogo(bank.name),/class="bank-logo"/);}
});
