import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1943} from '../scripts/add-1943.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-246-before-1943.json','../data/migrations/catalogue-250-before-1944.json','../data/verified-1943.json','../data/research-1943.json','../public/motos.json'].map(read));
test('1943 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,250);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1943(actual,c,b,photos).inventory,actual));
});
test('1943 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1942,1944]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1943(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1943(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1944;assert.throws(()=>integrate1943(before,input,b),/Attestation annuelle/);
});
test('1943 distinguishes military evolutions, museum specimens and bounded continuities',()=>{
 const s=periodStats(actual,1943,1943);assert.equal(s.documented,9);assert.equal(s.continued,5);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,5);
 assert.equal(filterHistoricalVehicles(actual,{year:1943}).length,9);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1943-dkw-rt125-1').manufacturer_id,v('1941-dkw-rt125').manufacturer_id);
 assert.equal(v('1943-dkw-rt125-1').dates.production_start_year.year,1943);
 assert.equal(v('1943-dkw-rt125-1').dates.production_end_year.year,1944);
 assert.equal(v('1943-enfield-wdre').dates.production_start_year.year,1943);
 assert.equal(v('1943-norton-16h-wd').manufacturer_id,v('1921-norton-16h-race').manufacturer_id);
 assert.equal(v('1943-norton-16h-wd').technical.displacement_cc,500);
 assert.equal(v('1943-norton-16h-wd').technical.cylinders,1);
 assert.equal(v('1943-gilera-marte').dates.production_start_year.year,1941);
 assert.equal(v('1943-gilera-marte').dates.production_end_year.year,1943);
 assert.equal(v('1943-gilera-marte').technical.displacement_cc,null);
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1941-zundapp-ks750'));
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1942-excelsior-welbike'));
 assert.ok(!c.attestations.some(a=>a.vehicle_id==='1942-harley-xa'));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['military']);assert.equal(v(m.id).documented_construction.year,1943);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1943 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1943 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
 assert.equal(c.models.filter(m=>photos.find(p=>p.id===m.id)?.photo).length,3);
 for(const m of c.models){
  const row=photos.find(p=>p.id===m.id);assert.ok(row,'Missing media record: '+m.id);
  const photo=row.photo;assert.deepEqual(actual.vehicles.find(v=>v.id===m.id).media.photo,photo);
  if(!photo){assert.equal(row.photoStatus,'none');assert.ok(row.photoStatusNote);continue;}
  assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.doesNotMatch(photo.author,/\{\{/);assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
  assert.equal(Object.keys(photo.local).length,3);
  for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
 }
});
