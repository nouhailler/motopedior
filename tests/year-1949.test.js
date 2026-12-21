import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1949} from '../scripts/add-1949.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-269-before-1949.json','../data/migrations/catalogue-273-before-1950.json','../data/verified-1949.json','../data/research-1949.json','../public/motos.json'].map(read));
test('1949 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,273);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1949(actual,c,b,photos).inventory,actual));
});
test('1949 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1948,1950]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1949(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1949(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1950;assert.throws(()=>integrate1949(before,input,b),/Attestation annuelle/);
});
test('1949 separates first series and preserves continuing families without duplicates',()=>{
 const s=periodStats(actual,1949,1949);assert.equal(s.documented,8);assert.equal(s.continued,4);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,4);
 assert.equal(filterHistoricalVehicles(actual,{year:1949}).length,8);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1949-honda-dream-d').dates.production_start_year.year,1949);
 assert.equal(v('1949-norton-dominator7').dates.production_start_year.year,1949);
 assert.equal(v('1949-triumph-thunderbird6t').technical.displacement_cc,649);
 assert.equal(v('1949-triumph-thunderbird6t').technical.cylinders,2);
 assert.equal(v('1949-sunbeam-s8').dates.production_end_year.year,1956);
 assert.notEqual(v('1949-sunbeam-s8').manufacturer_id,before.manufacturers.find(m=>m.name==='Associated Motor Cycles Ltd').id);
 assert.equal(actual.manufacturers.find(m=>m.id===v('1949-sunbeam-s8').manufacturer_id).name,'Sunbeam Cycles Limited');
 assert.equal(actual.manufacturers.length,before.manufacturers.length+1);
 for(const id of ['1948-bsa-bantam-d1','1948-piaggio-vespa125','1945-bsa-b31','1946-izh350'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1949);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1949 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1949 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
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
