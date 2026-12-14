import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1933} from '../scripts/add-1933.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-189-before-1933.json','../data/migrations/catalogue-195-before-1934.json','../data/verified-1933.json','../data/research-1933.json','../public/motos.json'].map(read));
test('1933 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,195);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1933(actual,c,b,photos).inventory,actual));
});
test('1933 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1932,1934]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1933(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1933(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1934;assert.throws(()=>integrate1933(before,input,b),/Attestation annuelle/);
});
test('1933 reuses 17 families and keeps competition and unknown first construction dates separate',()=>{
 const s=periodStats(actual,1933,1933);assert.equal(s.documented,23);assert.equal(s.continued,17);assert.equal(s.variants,0);assert.equal(s.competition,2);
 assert.equal(c.models.length,6);assert.equal(c.attestations.length,17);
 assert.equal(filterHistoricalVehicles(actual,{year:1933}).length,23);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(v('1933-zundapp-k800').technical.displacement_cc,null); // erroneous 4,800 cc museum field is not imported
 assert.equal(v('1933-brough-1150').mechanical_details.engine_manufacturer,'JAP');
 assert.equal(v('1933-excelsior-mechanical-marvel').mechanical_details.engine_manufacturer,'Blackburne');
 assert.equal(v('1933-velocette-mov').manufacturer_id,v('1931-velocette-gtp').manufacturer_id);
 for(const m of c.models){assert.equal(v(m.id).dates.prototype_year.year,null);assert.equal(v(m.id).documented_construction.year,1933)}
});
test('1933 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,6);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1933 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
 for(const m of c.models){
  const row=photos.find(p=>p.id===m.id);assert.ok(row,'Missing media record: '+m.id);
  const photo=row.photo;assert.deepEqual(actual.vehicles.find(v=>v.id===m.id).media.photo,photo);
  if(!photo)continue;
  assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
  assert.equal(Object.keys(photo.local).length,3);
  for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
 }
});
