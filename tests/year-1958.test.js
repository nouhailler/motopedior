import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1958} from '../scripts/add-1958.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-308-before-1958.json','../data/migrations/catalogue-312-before-1959.json','../data/verified-1958.json','../data/research-1958.json','../public/motos.json'].map(read));
test('1958 preserves prior vehicles and makers, validates and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,312);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1958(actual,c,b,photos).inventory,actual));
});
test('1958 rejects undated construction, unsuitable documentary proof and wrong annual scope',()=>{
 for(const year of [null,1957,1959]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1958(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1958(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1959;assert.throws(()=>integrate1958(before,input,b),/Attestation annuelle/);
});
test('1958 distinguishes construction, selling year and catalogue model year without duplicate families',()=>{
 const s=periodStats(actual,1958,1958);assert.equal(s.documented,13);assert.equal(s.continued,9);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,9);
 assert.equal(filterHistoricalVehicles(actual,{year:1958}).length,13);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const cub=v('1958-honda-supercub-c100');assert.equal(cub.technical.displacement_cc,49);assert.equal(cub.technical.gears,3);
 assert.equal(cub.dates.production_start_year.year,1958);assert.equal(cub.dates.commercialization_year.year,1958);
 const leader=v('1958-ariel-leader');assert.equal(leader.technical.displacement_cc,247);assert.equal(leader.technical.gears,4);
 assert.equal(leader.dates.production_start_year.year,1958);assert.equal(leader.technical.weight_kg,null);
 const c15=v('1958-bsa-c15');assert.equal(c15.dates.commercialization_year.year,1958);
 assert.equal(c15.technical.displacement_cc,null);assert.equal(c15.technical.gears,4);assert.equal(c15.dates.production_start_year.year,null);
 assert.match(c15.description,/millésime catalogue 1959/);
 const cs=v('1958-honda-dream-cs71');assert.equal(cs.technical.displacement_cc,247);assert.equal(cs.technical.cylinders,2);
 assert.equal(cs.dates.commercialization_year.year,1958);assert.equal(cs.technical.power_hp,null);
 assert.equal(cs.manufacturer_id,v('1957-honda-dream-c70').manufacturer_id);assert.notEqual(cs.id,v('1957-honda-dream-c70').id);
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 for(const id of ['1949-sunbeam-s8','1953-bmw-r25-3'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1958);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1958 seed preserves local edits and source links through repeated updates and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1958 all four models have licensed local photographs with scoped millesime notes and galleries',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));
 assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){
  const media=actual.vehicles.find(v=>v.id===row.id).media;assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const photo of [row.photo,...row.gallery]){
   assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.doesNotMatch(photo.author,/\{\{/);
   assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);assert.ok(photo.thumbnailUrl);assert.ok(photo.originalUrl);assert.ok(photo.reviewNote);
   assert.equal(Object.keys(photo.local).length,3);
   for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
  }
 }
 for(const id of ['1958-ariel-leader','1958-bsa-c15']){const r=rows.find(r=>r.id===id);assert.equal(r.photo.match,'approximate');assert.match(r.photo.reviewNote,/millésime/)}
 assert.match(rows.find(r=>r.id==='1958-honda-supercub-c100').photo.fileTitle,/1st Gen. 1958/);
 assert.equal(rows.find(r=>r.id==='1958-honda-dream-cs71').photo.fileTitle,'File:Honda Dream CS71.jpg');
});
