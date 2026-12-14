import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1932} from '../scripts/add-1932.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-183-before-1932.json','../data/migrations/catalogue-189-before-1933.json','../data/verified-1932.json','../data/research-1932.json','../public/motos.json'].map(read));
test('1932 preserves all earlier records and is idempotent',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,189);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1932(actual,c,b,photos).inventory,actual));
});
test('1932 requires dated construction and qualified sources',()=>{
 for(const year of [null,1931,1933]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1932(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1932(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1933;assert.throws(()=>integrate1932(before,input,b),/Attestation annuelle/);
});
test('1932 reuses families, keeps construction separate from model year and does not invent specifications',()=>{
 assert.equal(c.models.length,6);assert.equal(c.attestations.length,22);
 const s=periodStats(actual,1932,1932);assert.equal(s.documented,27);assert.equal(s.variants,1);assert.equal(s.continued,21);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.match(v('1932-enfield-bullet').description,/1933/);
 assert.equal(v('1932-enfield-bullet').documented_construction.year,1932);
 assert.equal(v('1932-dkw-sport500').technical.displacement_cc,null);
 assert.equal(v('1932-bmw-r4').dates.production_start_year.year,1932);
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
});
test('1932 updates preserve local edits and round trip exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,6);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('new published photos have attribution, allowed licences and local responsive assets',async()=>{
 assert.equal(c.models.filter(m=>photos.find(p=>p.id===m.id)?.photo).length,3);
 assert.equal(photos.filter(p=>p.id.startsWith('1931-')&&p.photo).length,17);
 for(const model of [...c.models,...(await read('../data/verified-1931.json')).models]){
  const photo=photos.find(p=>p.id===model.id)?.photo;if(!photo)continue;
  assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
  assert.ok(Object.keys(photo.local).length>=3);
  for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
 }
});
