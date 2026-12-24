import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1959} from '../scripts/add-1959.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles,isDocumentedConstruction} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos,reviews]=await Promise.all(['../data/migrations/catalogue-312-before-1959.json','../data/migrations/catalogue-316-before-1960.json','../data/verified-1959.json','../data/research-1959.json','../public/motos.json','../data/photo-reviews.json'].map(read));
test('1959 preserves prior vehicles and makers, validates and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,316);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1959(actual,c,b,photos).inventory,actual));
});
test('1959 rejects undated construction, unsuitable documentary proof and wrong annual scope',()=>{
 for(const year of [null,1958,1960]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1959(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1959(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1960;assert.throws(()=>integrate1959(before,input,b),/Attestation annuelle/);
});
test('1959 dates and specifications distinguish road models, factory racers and existing families',()=>{
 const stats=periodStats(actual,1959,1959);assert.equal(stats.documented,16);assert.equal(stats.continued,12);assert.equal(stats.competition,1);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,12);assert.equal(filterHistoricalVehicles(actual,{year:1959}).length,16);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const cb=v('1959-honda-cb92');assert.equal(cb.technical.displacement_cc,124);assert.equal(cb.technical.cylinders,2);assert.equal(cb.dates.commercialization_year.year,1959);
 const yd=v('1959-yamaha-yds1');assert.equal(yd.technical.displacement_cc,246);assert.equal(yd.technical.gears,5);assert.equal(yd.technical.power_hp,20);
 assert.equal(yd.dates.commercialization_year.year,1959);assert.deepEqual(yd.specializations,['road']);
 const elite=v('1959-ducati-200elite');assert.equal(elite.technical.displacement_cc,204);assert.equal(elite.dates.production_start_year.year,1959);assert.equal(elite.technical.power_hp,null);
 const rc=v('1959-honda-rc142');assert.equal(rc.technical.displacement_cc,124);assert.equal(rc.technical.cylinders,2);assert.equal(rc.technical.power_hp,null);
 assert.equal(rc.dates.commercialization_year.year,null);assert.deepEqual(rc.specializations,['competition']);assert.equal(rc.historical_status,'limited_production');
 assert.equal(actual.vehicles.filter(v=>v.name.toLowerCase().includes('bonneville')).length,1);
 assert.ok(c.attestations.some(a=>a.vehicle_id==='4'));assert.ok(c.attestations.some(a=>a.vehicle_id==='1958-bsa-c15'));
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 for(const id of ['1949-sunbeam-s8','1953-bmw-r25-3'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,1959);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1959 annual evidence documents the existing unverified Bonneville only in its scope',()=>{
 const old=actual.vehicles.find(v=>v.id==='4');assert.equal(old.existence_verified,false);assert.equal(old.review.status,'unreviewed');
 const scoped=attestedVehicle(actual,old,1959,1959);assert.equal(scoped.existence_verified,true);assert.ok(isDocumentedConstruction(scoped,1959,1959));
 assert.equal(scoped.technical.displacement_cc,null);assert.equal(scoped.technical.power_hp,null);assert.notEqual(scoped,old);
 assert.equal(attestedVehicle(actual,old,1958,1958),old);assert.equal(attestedVehicle(actual,old,1960,1960),old);
 const weak=structuredClone(actual);weak.construction_attestations.find(a=>a.vehicle_id==='4').confidence='C';assert.equal(attestedVehicle(weak,old,1959,1959),old);
 const missing=structuredClone(actual);const sourceId=missing.construction_attestations.find(a=>a.vehicle_id==='4').source_ids[0];missing.sources=missing.sources.filter(s=>s.id!==sourceId);assert.equal(attestedVehicle(missing,old,1959,1959),old);
 assert.deepEqual(old,before.vehicles.find(v=>v.id==='4'));
});
test('1959 seed preserves local edits and source links through repeated updates and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1959 seven licensed local photographs retain attribution and reject the road-racer substitution',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),7);
 for(const row of rows){
  const media=actual.vehicles.find(v=>v.id===row.id).media;assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const photo of [row.photo,...row.gallery]){
   assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.doesNotMatch(photo.author,/\{\{/);
   assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);assert.ok(photo.thumbnailUrl);assert.ok(photo.originalUrl);assert.ok(photo.reviewNote);
   assert.equal(Object.keys(photo.local).length,3);for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
  }
 }
 const yd=rows.find(r=>r.id==='1959-yamaha-yds1');assert.equal(yd.photo.fileTitle,'File:Yamaha Sports 250S YDS-1.jpg');
 assert.equal(reviews[yd.id].photos.find(p=>p.fileTitle==='File:YAMAHA YDS-1 1959 Yamaha Communication Plaza.jpg').approved,false);
 for(const id of ['1959-ducati-200elite','1959-honda-rc142'])assert.equal(rows.find(r=>r.id===id).photo.match,'approximate');
 assert.match(rows.find(r=>r.id==='1959-honda-cb92').gallery[0].reviewNote,/1961/);
});
