import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1945} from '../scripts/add-1945.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-253-before-1945.json','../data/migrations/catalogue-257-before-1946.json','../data/verified-1945.json','../data/research-1945.json','../public/motos.json'].map(read));
test('1945 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,257);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1945(actual,c,b,photos).inventory,actual));
});
test('1945 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1944,1946]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1945(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1945(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1946;assert.throws(()=>integrate1945(before,input,b),/Attestation annuelle/);
});
test('1945 separates the MP6 prototype from series production and retains rigid-frame road versions',()=>{
 const s=periodStats(actual,1945,1945);assert.equal(s.documented,8);assert.equal(s.continued,4);assert.equal(s.prototypes,1);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,4);
 assert.equal(filterHistoricalVehicles(actual,{year:1945}).length,8);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1945-piaggio-mp6').dates.prototype_year.year,1945);
 assert.equal(v('1945-piaggio-mp6').historical_status,'prototype');
 assert.equal(v('1945-piaggio-mp6').dates.production_start_year.year,null);
 assert.equal(v('1945-bsa-b31').manufacturer_id,v('1940-bsa-wm20').manufacturer_id);
 assert.equal(v('1945-bsa-b31').dates.production_start_year.year,1945);
 assert.equal(v('1945-ajs-16m').manufacturer_id,v('1939-sunbeam-b24s').manufacturer_id);
 assert.equal(v('1945-ajs-16m').dates.production_start_year.year,1945);
 assert.equal(v('1945-ajs-16m').technical.cylinders,1);
 assert.equal(v('1945-harley-u').manufacturer_id,v('1936-harley-el').manufacturer_id);
 assert.equal(v('1945-harley-u').dates.production_start_year.year,null);
 for(const id of ['1940-bsa-wm20','1942-triumph-3hw','1943-enfield-wdre'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
 for(const m of c.models){if(m.id==='1945-piaggio-mp6'){assert.deepEqual(v(m.id).specializations,['experimental']);continue;}assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1945);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1945 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1945 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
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
