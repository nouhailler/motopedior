import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1934} from '../scripts/add-1934.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-195-before-1934.json','../data/migrations/catalogue-201-before-1935.json','../data/verified-1934.json','../data/research-1934.json','../public/motos.json'].map(read));
test('1934 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,201);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1934(actual,c,b,photos).inventory,actual));
});
test('1934 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1933,1935]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1934(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1934(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1935;assert.throws(()=>integrate1934(before,input,b),/Attestation annuelle/);
});
test('1934 reuses 14 families and keeps competition and unknown first construction dates separate',()=>{
 const s=periodStats(actual,1934,1934);assert.equal(s.documented,20);assert.equal(s.continued,14);assert.equal(s.variants,0);assert.equal(s.competition,0);
 assert.equal(c.models.length,6);assert.equal(c.attestations.length,14);
 assert.equal(filterHistoricalVehicles(actual,{year:1934}).length,20);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(s.prototypes,1);
 assert.equal(v('1934-bmw-r7').historical_status,'prototype');
 assert.equal(v('1934-velocette-mac').manufacturer_id,v('1931-velocette-gtp').manufacturer_id);
 assert.equal(v('1934-nimbus-c').manufacturer_id,v('1919-nimbus-preserie').manufacturer_id);
 assert.equal(v('1934-jawa-350sv').technical.displacement_cc,null);
 assert.equal(v('1934-indian-sport-scout').dates.production_start_year.year,1934);
 for(const m of c.models){assert.equal(v(m.id).dates.prototype_year.year,null);assert.equal(v(m.id).documented_construction.year,1934)}
});
test('1934 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,6);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1934 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
 for(const m of c.models){
  const row=photos.find(p=>p.id===m.id);assert.ok(row,'Missing media record: '+m.id);
  const photo=row.photo;assert.deepEqual(actual.vehicles.find(v=>v.id===m.id).media.photo,photo);
  assert.ok(photo,'Photo validée manquante : '+m.id);
  assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
  assert.equal(Object.keys(photo.local).length,3);
  for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
 }
});
