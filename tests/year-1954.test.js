import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1954} from '../scripts/add-1954.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-289-before-1954.json','../data/migrations/catalogue-293-before-1955.json','../data/verified-1954.json','../data/research-1954.json','../public/motos.json'].map(read));
test('1954 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,293);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1954(actual,c,b,photos).inventory,actual));
});
test('1954 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1953,1955]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1954(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1954(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1955;assert.throws(()=>integrate1954(before,input,b),/Attestation annuelle/);
});
test('1954 distinguishes model revisions and preserves approximate Zigolo dating',()=>{
 const s=periodStats(actual,1954,1954);assert.equal(s.documented,11);assert.equal(s.continued,7);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,7);
 assert.equal(filterHistoricalVehicles(actual,{year:1954}).length,11);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1954-honda-juno-k').dates.production_start_year.year,1954);
 assert.equal(v('1954-suzuki-colleda-co').technical.displacement_cc,90);
 assert.equal(v('1954-suzuki-colleda-co').technical.gears,3);
 assert.equal(v('1954-triumph-tiger-cub').technical.displacement_cc,199);
 assert.equal(v('1954-triumph-tiger-cub').manufacturer_id,v('1949-triumph-thunderbird6t').manufacturer_id);
 assert.equal(v('1954-moto-guzzi-zigolo98').documented_construction.precision,'approximate');
 assert.equal(v('1954-moto-guzzi-zigolo98').presentation_date.year,1953);
 assert.equal(v('1954-moto-guzzi-zigolo98').technical.gears,3);
 assert.equal(v('1954-moto-guzzi-zigolo98').dates.production_start_year.year,null);
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 assert.ok(!c.attestations.some(a=>a.vehicle_id==='1951-bmw-r25-2'));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1954);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1954 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1954 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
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
