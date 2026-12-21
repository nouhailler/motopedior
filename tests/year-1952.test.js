import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1952} from '../scripts/add-1952.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-281-before-1952.json','../data/migrations/catalogue-285-before-1953.json','../data/verified-1952.json','../data/research-1952.json','../public/motos.json'].map(read));
test('1952 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,285);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1952(actual,c,b,photos).inventory,actual));
});
test('1952 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1951,1953]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1952(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1952(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1953;assert.throws(()=>integrate1952(before,input,b),/Attestation annuelle/);
});
test('1952 distinguishes NSU preproduction, later series and existing families',()=>{
 const s=periodStats(actual,1952,1952);assert.equal(s.documented,10);assert.equal(s.continued,6);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,6);
 assert.equal(filterHistoricalVehicles(actual,{year:1952}).length,10);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1952-bmw-r68').technical.displacement_cc,594);
 assert.equal(v('1952-bmw-r68').technical.gears,4);
 assert.equal(v('1952-bmw-r68').dates.production_end_year.year,1954);
 assert.equal(v('1952-norton-dominator88').manufacturer_id,v('1949-norton-dominator7').manufacturer_id);
 assert.equal(v('1952-norton-dominator88').dates.production_start_year.year,null);
 assert.equal(v('1952-ducati-cruiser175').technical.displacement_cc,175);
 assert.equal(v('1952-ducati-cruiser175').technical.cylinders,1);
 assert.equal(v('1952-nsu-max').historical_status,'pre_production');
 assert.equal(v('1952-nsu-max').dates.production_start_year.year,1953);
 assert.equal(v('1952-nsu-max').technical.displacement_cc,null);
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 for(const id of ['1948-bsa-bantam-d1','1945-bsa-b31','1950-bsa-a10-golden-flash','1949-sunbeam-s8','1951-bmw-r25-2','1951-bmw-r51-3'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
 assert.ok(!c.attestations.some(a=>a.vehicle_id==='1946-izh350'));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1952);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1952 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1952 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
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
