import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1947} from '../scripts/add-1947.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-261-before-1947.json','../data/migrations/catalogue-265-before-1948.json','../data/verified-1947.json','../data/research-1947.json','../public/motos.json'].map(read));
test('1947 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,265);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1947(actual,c,b,photos).inventory,actual));
});
test('1947 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1946,1948]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1947(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1947(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1948;assert.throws(()=>integrate1947(before,input,b),/Attestation annuelle/);
});
test('1947 distinguishes construction, launch and later versions without manufacturer duplicates',()=>{
 const s=periodStats(actual,1947,1947);assert.equal(s.documented,6);assert.equal(s.continued,2);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,2);
 assert.equal(filterHistoricalVehicles(actual,{year:1947}).length,6);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1947-bsa-a7').manufacturer_id,v('1945-bsa-b31').manufacturer_id);
 assert.equal(v('1947-lambretta125a').dates.production_start_year.year,1947);
 assert.equal(v('1947-gilera-saturno-sport').dates.production_start_year.year,1946);
 assert.equal(v('1947-gilera-saturno-sport').technical.gears,4);
 assert.equal(v('1947-moto-guzzi-guzzino').dates.production_start_year.year,1946);
 assert.equal(v('1947-moto-guzzi-guzzino').dates.production_end_year.year,null);
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1946-izh350'));
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1945-bsa-b31'));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1947);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1947 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1947 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
 assert.equal(c.models.filter(m=>photos.find(p=>p.id===m.id)?.photo).length,4);
 for(const m of c.models){
  const row=photos.find(p=>p.id===m.id);assert.ok(row,'Missing media record: '+m.id);
  const photo=row.photo;assert.deepEqual(actual.vehicles.find(v=>v.id===m.id).media.photo,photo);
  if(!photo){assert.equal(row.photoStatus,'none');assert.ok(row.photoStatusNote);continue;}
  assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.doesNotMatch(photo.author,/\{\{/);assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
  assert.equal(Object.keys(photo.local).length,3);
  for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
 }
});
