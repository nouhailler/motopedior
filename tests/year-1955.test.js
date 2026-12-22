import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1955} from '../scripts/add-1955.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-293-before-1955.json','../data/migrations/catalogue-298-before-1956.json','../data/verified-1955.json','../data/research-1955.json','../public/motos.json'].map(read));
test('1955 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,298);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1955(actual,c,b,photos).inventory,actual));
});
test('1955 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1954,1956]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1955(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1955(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1956;assert.throws(()=>integrate1955(before,input,b),/Attestation annuelle/);
});
test('1955 separates early prototypes, production models and later revisions',()=>{
 const s=periodStats(actual,1955,1955);assert.equal(s.documented,10);assert.equal(s.continued,6);
 assert.equal(c.models.length,5);assert.equal(c.attestations.length,6);
 assert.equal(filterHistoricalVehicles(actual,{year:1955}).length,10);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const ya=v('1955-yamaha-ya1');
 assert.equal(ya.dates.prototype_year.year,1954);
 assert.equal(ya.dates.production_start_year.year,1954);
 assert.equal(ya.dates.commercialization_year.year,1955);
 assert.equal(ya.documented_construction,undefined);
 assert.equal(ya.technical.displacement_cc,123);
 assert.equal(ya.technical.gears,4);
 assert.ok(actual.construction_attestations.some(a=>a.vehicle_id===ya.id&&a.date.year===1955));
 assert.equal(v('1955-bmw-r50').technical.displacement_cc,494);
 assert.equal(v('1955-bmw-r69').technical.power_hp,35);
 for(const id of ['1955-bmw-r50','1955-bmw-r69']){
  assert.equal(v(id).dates.production_start_year.year,1955);
  assert.equal(v(id).dates.production_end_year.year,1960);
  assert.equal(v(id).presentation_date.year,1955);
 }
 assert.equal(v('1955-piaggio-vespa150gs').technical.displacement_cc,145.6);
 assert.equal(v('1955-piaggio-vespa150gs').manufacturer_id,v('1953-piaggio-vespa125u').manufacturer_id);
 const co=v('1955-suzuki-colleda-cox');assert.equal(co.technical.displacement_cc,123);
 assert.ok(co.relationships.some(r=>r.type==='variant_of'&&r.target_id==='1954-suzuki-colleda-co'));
 assert.equal(v('1954-suzuki-colleda-co').technical.displacement_cc,90);
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 for(const id of ['1951-bmw-r51-3','1952-bmw-r68'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);if(m.id!==ya.id){assert.equal(v(m.id).documented_construction.year,1955);assert.equal(v(m.id).dates.prototype_year.year,null)}}
});
test('1955 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,5);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1955 photos retain rights, scoped identification and local gallery assets',async()=>{
 assert.equal(c.models.filter(m=>photos.find(p=>p.id===m.id)?.photo).length,5);
 const newRows=c.models.map(m=>photos.find(p=>p.id===m.id));
 assert.equal(newRows.reduce((n,r)=>n+1+r.gallery.length,0),7);
 for(const row of newRows){
  const media=actual.vehicles.find(v=>v.id===row.id).media;
  assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const photo of [row.photo,...row.gallery]){
   assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.doesNotMatch(photo.author,/\{\{/);
   assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
   assert.equal(Object.keys(photo.local).length,3);
   for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
  }
 }
 const co=newRows.find(r=>r.id==='1955-suzuki-colleda-cox');
 assert.equal(co.photo.match,'approximate');assert.match(co.photo.reviewNote,/pas une COX/);
 assert.equal(co.photo.fileTitle,'File:Suzuki Colleda CO.JPG');
});
