import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1960} from '../scripts/add-1960.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-316-before-1960.json','../data/migrations/catalogue-320-before-1961.json','../data/verified-1960.json','../data/research-1960.json','../public/motos.json'].map(read));
test('1960 preserves prior vehicles and makers, validates and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,320);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1960(actual,c,b,photos).inventory,actual));
});
test('1960 rejects undated construction, unsuitable documentary proof and wrong annual scope',()=>{
 for(const year of [null,1959,1961]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1960(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1960(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1961;assert.throws(()=>integrate1960(before,input,b),/Attestation annuelle/);
});
test('1960 dates and specifications distinguish successors, launches and the pending R50S',()=>{
 const stats=periodStats(actual,1960,1960);assert.equal(stats.documented,17);assert.equal(stats.continued,13);assert.equal(stats.pendingCandidates,1);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,13);assert.equal(filterHistoricalVehicles(actual,{year:1960}).length,17);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const r69=v('1960-bmw-r69s');assert.equal(r69.technical.displacement_cc,594);assert.equal(r69.technical.power_hp,42);assert.equal(r69.dates.production_end_year.year,1969);
 const r27=v('1960-bmw-r27');assert.equal(r27.technical.displacement_cc,247);assert.equal(r27.technical.cylinders,1);assert.equal(r27.technical.power_hp,18);
 assert.ok(r27.relationships.some(r=>r.type==='successor_of'&&r.target_id==='1956-bmw-r26'));assert.equal(r27.dates.production_end_year.year,1966);
 const cb=v('1960-honda-cb72');assert.equal(cb.technical.displacement_cc,247);assert.equal(cb.technical.cylinders,2);assert.equal(cb.technical.power_hp,24);
 assert.equal(cb.presentation_date.year,1960);assert.equal(cb.dates.production_start_year.year,1960);assert.equal(cb.dates.commercialization_year.year,1960);
 const arrow=v('1960-ariel-arrow');assert.equal(arrow.technical.displacement_cc,247);assert.equal(arrow.technical.cylinders,2);assert.equal(arrow.technical.power_hp,null);assert.equal(arrow.dates.commercialization_year.year,1960);
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 assert.ok(!v('1960-bmw-r50s'));const pending=actual.research_batches.find(x=>x.id===b.id).references.find(x=>x.name==='BMW R 50 S');assert.equal(pending.decision,'pending');assert.equal(pending.vehicle_id,null);assert.equal(pending.candidate.existence_verified,false);assert.match(pending.note,/photo/);
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,1960);assert.equal(v(m.id).dates.prototype_year.year,null);assert.deepEqual(v(m.id).specializations,['road'])}
});
test('1960 scoped continuities keep the outgoing BMW and Bonneville separate from new specifications',()=>{
 const r69=actual.vehicles.find(v=>v.id==='1955-bmw-r69');assert.equal(attestedVehicle(actual,r69,1960,1960).technical.power_hp,null);
 assert.notEqual(r69.id,actual.vehicles.find(v=>v.id==='1960-bmw-r69s').id);
 const t=actual.vehicles.find(v=>v.id==='4');const scoped=attestedVehicle(actual,t,1960,1960);assert.equal(scoped.existence_verified,true);assert.equal(scoped.technical.displacement_cc,null);assert.equal(t.existence_verified,false);
 assert.equal(attestedVehicle(actual,t,1961,1961),t);
 for(const id of ['1949-sunbeam-s8','1953-bmw-r25-3'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 assert.equal(actual.vehicles.filter(v=>v.name.toLowerCase().includes('bonneville')).length,1);
});
test('1960 seed preserves local edits and source links through repeated updates and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1960 new models have licensed local photographs with attribution and scoped gallery notes',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){
  const media=actual.vehicles.find(v=>v.id===row.id).media;assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const photo of [row.photo,...row.gallery]){
   assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.doesNotMatch(photo.author,/\{\{/);
   assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);assert.ok(photo.thumbnailUrl);assert.ok(photo.originalUrl);assert.ok(photo.reviewNote);
   assert.equal(Object.keys(photo.local).length,3);for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
  }
 }
 const cb=rows.find(r=>r.id==='1960-honda-cb72');assert.equal(cb.photo.fileTitle,'File:Honda Dream C72 Super Sports.jpg');
 const arrow=rows.find(r=>r.id==='1960-ariel-arrow');assert.equal(arrow.photo.match,'approximate');assert.match(arrow.photo.reviewNote,/millésime/);assert.match(arrow.photo.reviewNote,/sous-version/);
 const reviews=await read('../data/photo-reviews.json');
 for(const [id,title] of [['1960-bmw-r69s','File:BMW R69S (1960) Solitude Revival 2022 1X7A0018.jpg'],['1960-bmw-r27','File:BMW R27 Athens.jpg'],['1960-ariel-arrow','File:Ariel Arrow 250 Special (1959).jpg']])assert.equal(reviews[id].photos.find(p=>p.fileTitle===title).approved,false);
});
