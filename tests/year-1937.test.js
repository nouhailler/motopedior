import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1937} from '../scripts/add-1937.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-213-before-1937.json','../data/migrations/catalogue-218-before-1938.json','../data/verified-1937.json','../data/research-1937.json','../public/motos.json'].map(read));
test('1937 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,218);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1937(actual,c,b,photos).inventory,actual));
});
test('1937 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1936,1938]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1937(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1937(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1938;assert.throws(()=>integrate1937(before,input,b),/Attestation annuelle/);
});
test('1937 reuses 16 families and keeps competition and unknown first construction dates separate',()=>{
 const s=periodStats(actual,1937,1937);assert.equal(s.documented,21);assert.equal(s.continued,16);assert.equal(s.variants,0);assert.equal(s.competition,0);
 assert.equal(c.models.length,5);assert.equal(c.attestations.length,16);
 assert.equal(filterHistoricalVehicles(actual,{year:1937}).length,21);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(s.prototypes,0);
 assert.equal(v('1937-bmw-r6').dates.production_end_year.year,1937);
 assert.equal(v('1937-bmw-r20').technical.displacement_cc,192);
 assert.equal(v('1937-bmw-r35').dates.production_end_year.year,1940);
 assert.equal(v('1937-gnome-rhone-junior').dates.production_start_year.year,1934);
 assert.equal(v('1937-indian-four437').technical.cylinders,4);
 assert.equal(v('1937-indian-four437').dates.production_start_year.year,null);
 assert.equal(v('1937-bmw-r20').manufacturer_id,v('1937-bmw-r6').manufacturer_id);
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1930-brough-ss80'));
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1936-harley-el'));
 for(const m of c.models){assert.equal(v(m.id).dates.prototype_year.year,null);assert.equal(v(m.id).documented_construction.year,1937)}
});
test('1937 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,5);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1937 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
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
