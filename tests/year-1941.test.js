import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1941} from '../scripts/add-1941.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-236-before-1941.json','../data/migrations/catalogue-242-before-1942.json','../data/verified-1941.json','../data/research-1941.json','../public/motos.json'].map(read));
test('1941 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,242);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1941(actual,c,b,photos).inventory,actual));
});
test('1941 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1940,1942]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1941(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1941(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1942;assert.throws(()=>integrate1941(before,input,b),/Attestation annuelle/);
});
test('1941 reuses nine families and keeps early M72 production separate from later factories',()=>{
 const s=periodStats(actual,1941,1941);assert.equal(s.documented,15);assert.equal(s.continued,9);assert.equal(s.variants,0);assert.equal(s.competition,0);
 assert.equal(c.models.length,6);assert.equal(c.attestations.length,9);
 assert.equal(filterHistoricalVehicles(actual,{year:1941}).length,15);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 assert.equal(s.prototypes,0);
 assert.equal(v('1941-mmz-m72').dates.prototype_year.year,1941);
 assert.equal(v('1941-mmz-m72').dates.production_start_year.year,1941);
 assert.equal(v('1941-bmw-r75').technical.displacement_cc,745);
 assert.equal(v('1941-dkw-rt125').technical.gears,3);
 assert.equal(v('1941-dkw-rt125').dates.production_start_year.year,1940);
 assert.equal(v('1941-indian-741').technical.displacement_cc,null);
 assert.equal(v('1941-indian-741').manufacturer_id,v('1939-indian-junior-scout').manufacturer_id);
 assert.equal(v('1941-matchless-g3l').manufacturer_id,v('1940-matchless-g3wo').manufacturer_id);
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1940-bsa-wm20'&&a.specializations.includes('military')));
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1936-harley-el'));
 assert.ok(!c.models.some(m=>/wd.co/i.test(m.name)));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,m.id==='1941-dkw-rt125'?['road']:['military']);if(m.id==='1941-mmz-m72')continue;assert.equal(v(m.id).dates.prototype_year.year,null);assert.equal(v(m.id).documented_construction.year,1941)}

});
test('1941 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,6);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1941 photos retain allowed licences, attribution and local assets matching the historical catalogue',async()=>{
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
