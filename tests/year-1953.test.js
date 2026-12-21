import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1953} from '../scripts/add-1953.mjs';
import {validateInventory} from '../src/history/domain.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-285-before-1953.json','../data/migrations/catalogue-289-before-1954.json','../data/verified-1953.json','../data/research-1953.json','../public/motos.json'].map(read));
test('1953 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,289);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1953(actual,c,b,photos).inventory,actual));
});
test('1953 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1952,1954]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1953(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1953(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1954;assert.throws(()=>integrate1953(before,input,b),/Attestation annuelle/);
});
test('1953 separates BMW generations, specific versions and NSU serial production',()=>{
 const s=periodStats(actual,1953,1953);assert.equal(s.documented,12);assert.equal(s.continued,8);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,8);
 assert.equal(filterHistoricalVehicles(actual,{year:1953}).length,12);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1953-bmw-r25-3').technical.displacement_cc,247);
 assert.equal(v('1953-bmw-r25-3').technical.gears,4);
 assert.equal(v('1953-bmw-r25-3').manufacturer_id,v('1951-bmw-r25-2').manufacturer_id);
 assert.equal(v('1953-piaggio-vespa125u').dates.production_start_year.year,1953);
 assert.equal(v('1953-piaggio-vespa125u').manufacturer_id,v('1948-piaggio-vespa125').manufacturer_id);
 assert.equal(v('1953-ducati98sport').technical.displacement_cc,98);
 assert.equal(v('1953-dkw-rt175').technical.displacement_cc,null);
 assert.equal(v('1952-nsu-max').historical_status,'pre_production');
 assert.equal(attestedVehicle(actual,v('1952-nsu-max'),1953,1953).historical_status,'production');
 assert.equal(attestedVehicle(actual,v('1952-nsu-max'),1953,1953).technical.displacement_cc,null);
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1952-nsu-max'));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1953);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1953 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1953 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
 assert.equal(c.models.filter(m=>photos.find(p=>p.id===m.id)?.photo).length,3);
 const missing=photos.find(p=>p.id==='1953-piaggio-vespa125u');assert.equal(missing.photo,null);assert.equal(missing.photoStatus,'none');assert.match(missing.photoStatusNote,/Aucune photo réutilisable/);
 for(const m of c.models){
  const row=photos.find(p=>p.id===m.id);assert.ok(row,'Missing media record: '+m.id);
  const photo=row.photo;assert.deepEqual(actual.vehicles.find(v=>v.id===m.id).media.photo,photo);
  if(!photo){assert.equal(row.photoStatus,'none');assert.ok(row.photoStatusNote);continue;}
  assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.doesNotMatch(photo.author,/\{\{/);assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
  assert.equal(Object.keys(photo.local).length,3);
  for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
 }
});
