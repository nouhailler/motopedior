import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1951} from '../scripts/add-1951.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-277-before-1951.json','../data/migrations/catalogue-281-before-1952.json','../data/verified-1951.json','../data/research-1951.json','../public/motos.json'].map(read));
test('1951 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,281);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1951(actual,c,b,photos).inventory,actual));
});
test('1951 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1950,1952]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1951(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1951(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1952;assert.throws(()=>integrate1951(before,input,b),/Attestation annuelle/);
});
test('1951 separates Dream generations, BMW revisions and IZH successors',()=>{
 const s=periodStats(actual,1951,1951);assert.equal(s.documented,10);assert.equal(s.continued,6);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,6);
 assert.equal(filterHistoricalVehicles(actual,{year:1951}).length,10);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1951-honda-dream-e').technical.displacement_cc,146);
 assert.equal(v('1951-honda-dream-e').manufacturer_id,v('1949-honda-dream-d').manufacturer_id);
 assert.equal(v('1951-bmw-r25-2').technical.displacement_cc,247);
 assert.equal(v('1951-bmw-r25-2').dates.production_end_year.year,1953);
 assert.equal(v('1951-bmw-r25-2').manufacturer_id,v('1950-bmw-r25').manufacturer_id);
 assert.equal(v('1951-bmw-r51-3').technical.displacement_cc,494);
 assert.equal(v('1951-bmw-r51-3').technical.gears,4);
 assert.equal(v('1951-bmw-r51-3').dates.production_end_year.year,1954);
 assert.equal(v('1951-izh49').manufacturer_id,v('1946-izh350').manufacturer_id);
 assert.equal(v('1951-izh49').technical.displacement_cc,null);
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 for(const id of ['1948-bsa-bantam-d1','1945-bsa-b31','1946-izh350','1949-sunbeam-s8','1950-bmw-r25','1950-bmw-r51-2'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1951);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1951 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1951 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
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
