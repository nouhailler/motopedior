import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1942} from '../scripts/add-1942.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-242-before-1942.json','../data/migrations/catalogue-246-before-1943.json','../data/verified-1942.json','../data/research-1942.json','../public/motos.json'].map(read));
test('1942 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,246);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1942(actual,c,b,photos).inventory,actual));
});
test('1942 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1941,1943]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1942(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1942(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1943;assert.throws(()=>integrate1942(before,input,b),/Attestation annuelle/);
});
test('1942 distinguishes military versions and only reuses documented production ranges',()=>{
 const s=periodStats(actual,1942,1942);assert.equal(s.documented,7);assert.equal(s.continued,3);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,3);
 assert.equal(filterHistoricalVehicles(actual,{year:1942}).length,7);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1942-harley-wlc').manufacturer_id,v('1940-harley-wla').manufacturer_id);
 assert.equal(v('1942-harley-wlc').technical.displacement_cc,750);
 assert.equal(v('1942-harley-xa').technical.cylinders,2);
 assert.equal(v('1942-harley-xa').historical_status,'limited_production');
 assert.equal(v('1942-triumph-3hw').technical.displacement_cc,350);
 assert.equal(v('1942-excelsior-welbike').dates.production_start_year.year,1942);
 assert.equal(v('1942-excelsior-welbike').dates.production_end_year.year,1943);
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['military']);assert.equal(v(m.id).documented_construction.year,1942);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1942 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1942 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
 assert.equal(c.models.filter(m=>photos.find(p=>p.id===m.id)?.photo).length,4);
 for(const m of c.models){
  const row=photos.find(p=>p.id===m.id);assert.ok(row,'Missing media record: '+m.id);
  const photo=row.photo;assert.deepEqual(actual.vehicles.find(v=>v.id===m.id).media.photo,photo);
  if(!photo){assert.equal(row.photoStatus,'none');assert.ok(row.photoStatusNote);continue;}
  assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
  assert.equal(Object.keys(photo.local).length,3);
  for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
 }
});
