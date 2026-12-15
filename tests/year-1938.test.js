import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1938} from '../scripts/add-1938.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-218-before-1938.json','../data/migrations/catalogue-224-before-1939.json','../data/verified-1938.json','../data/research-1938.json','../public/motos.json'].map(read));
test('1938 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,224);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1938(actual,c,b,photos).inventory,actual));
});
test('1938 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1937,1939]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1938(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1938(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1939;assert.throws(()=>integrate1938(before,input,b),/Attestation annuelle/);
});
test('1938 reuses 12 families and keeps competition and unknown first construction dates separate',()=>{
 const s=periodStats(actual,1938,1938);assert.equal(s.documented,18);assert.equal(s.continued,12);assert.equal(s.variants,0);assert.equal(s.competition,0);
 assert.equal(c.models.length,6);assert.equal(c.attestations.length,12);
 assert.equal(filterHistoricalVehicles(actual,{year:1938}).length,18);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(s.prototypes,0);
 assert.equal(v('1938-bmw-r23').technical.displacement_cc,247);
 assert.equal(v('1938-bmw-r51').dates.production_end_year.year,1940);
 assert.equal(v('1938-bmw-r66').technical.displacement_cc,597);
 assert.equal(v('1938-bmw-r71').technical.displacement_cc,746);
 assert.equal(v('1938-triumph-speed-twin').technical.displacement_cc,497);
 assert.equal(v('1938-triumph-speed-twin').dates.production_start_year.year,null);
 assert.equal(v('1938-bmw-r23').manufacturer_id,v('1937-bmw-r20').manufacturer_id);
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1937-bmw-r20'));
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1937-gnome-rhone-junior'));
 assert.ok(!c.attestations.some(a=>a.vehicle_id==='1937-bmw-r6'));
 for(const m of c.models){assert.equal(v(m.id).dates.prototype_year.year,null);assert.equal(v(m.id).documented_construction.year,1938)}
});
test('1938 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,6);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1938 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
 assert.equal(c.models.filter(m=>photos.find(p=>p.id===m.id)?.photo).length,6);
 for(const m of c.models){
  const row=photos.find(p=>p.id===m.id);assert.ok(row,'Missing media record: '+m.id);
  const photo=row.photo;assert.deepEqual(actual.vehicles.find(v=>v.id===m.id).media.photo,photo);
  if(!photo){assert.equal(row.photoStatus,'none');assert.ok(row.photoStatusNote);continue;}
  assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
  assert.equal(Object.keys(photo.local).length,3);
  for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
 }
});
