import test from 'node:test';
import assert from 'node:assert/strict';
import { newInvitation, validateInvitation } from '../server/schema.mjs';
import { availableTemplates, decorationForTemplate, getTemplate } from '../src/templates.js';

test('legacy invitations retain their default; only implemented templates can be saved', () => {
  const draft = newInvitation('example');
  delete draft.templateId;
  assert.equal(validateInvitation(draft, draft.id).templateId, 'floral-reverie');
  const sunset = newInvitation('sunset', 'sunset-bloom');
  assert.equal(validateInvitation(sunset, sunset.id).templateId, 'sunset-bloom');
  assert.equal(sunset.decoration, '/assets/sunset-bloom.webp');
  for (const id of ['garden-celebration','lilac-romance','unknown','',null,{}]) {
    assert.throws(() => newInvitation('example',id), /belum tersedia/);
    assert.throws(() => validateInvitation({...draft,templateId:id},draft.id), /belum tersedia/);
  }
});

test('changing design swaps only built-in decoration, preserving custom media and deliberately empty decoration', () => {
  assert.equal(decorationForTemplate('/assets/floral-watercolor.png','sunset-bloom'),getTemplate('sunset-bloom').decoration);
  assert.equal(decorationForTemplate('/assets/sunset-bloom.webp','floral-reverie'),getTemplate('floral-reverie').decoration);
  for(const media of ['', 'https://res.cloudinary.com/example/image/upload/flowers.webp']) {
    assert.equal(decorationForTemplate(media,'sunset-bloom'),media);
  }
});

test('every design on sale has its place, letters, line and cover on the front page',async()=>{
  const {readFile,access}=await import('node:fs/promises'),{groups}=await import('../src/templates.js');
  const css=await readFile(new URL('../src/home.css',import.meta.url),'utf8');
  for(const {id,group,letters,short} of availableTemplates){
    assert.ok(groups[group],`${id}: group`);assert.ok(short?.length>10&&short.length<=60,`${id}: short`);
    assert.ok(css.includes(`font-family:'${letters}'`)||css.includes(`font-family:${letters};`),`${id}: letters`);
    await access(new URL(`../public/assets/katalog/${id}.webp`,import.meta.url));
  }
});
