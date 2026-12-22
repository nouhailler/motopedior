import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1956} from '../scripts/add-1956.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-298-before-1956.json','../data/migrations/catalogue-303-before-1957.json','../data/verified-1956.json','../data/research-1956.json','../public/motos.json'].map(read));
test('1956 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,303);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1956(actual,c,b,photos).inventory,actual));
});
test('1956 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1955,1957]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1956(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1956(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1957;assert.throws(()=>integrate1956(before,input,b),/Attestation annuelle/);
});
test('1956 separates model revisions, annual continuities and independently documented dates',()=>{
 const s=periodStats(actual,1956,1956);assert.equal(s.documented,13);assert.equal(s.continued,8);
 assert.equal(c.models.length,5);assert.equal(c.attestations.length,8);
 assert.equal(filterHistoricalVehicles(actual,{year:1956}).length,13);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const r26=v('1956-bmw-r26'),r60=v('1956-bmw-r60');
 assert.equal(r26.technical.displacement_cc,247);assert.equal(r26.technical.cylinders,1);
 assert.equal(r60.technical.displacement_cc,594);assert.equal(r60.technical.power_hp,28);
 for(const m of [r26,r60]){assert.equal(m.dates.production_start_year.year,1956);assert.equal(m.dates.production_end_year.year,1960)}
 const n=v('1956-norton-dominator99');assert.equal(n.technical.displacement_cc,596);
 assert.equal(n.dates.prototype_year.year,null);assert.equal(n.dates.production_start_year.year,null);
 assert.equal(n.manufacturer_id,v('1952-norton-dominator88').manufacturer_id);
 const nsu=v('1956-nsu-supermax');assert.equal(nsu.technical.cylinders,1);
 assert.equal(nsu.technical.displacement_cc,null);
 assert.ok(nsu.relationships.some(r=>r.type==='variant_of'&&r.target_id==='1952-nsu-max'));
 const yc=v('1956-yamaha-yc1');assert.equal(yc.technical.displacement_cc,174);
 assert.equal(yc.presentation_date.year,1956);assert.equal(yc.dates.production_start_year.year,1956);
 const ya=v('1955-yamaha-ya1');assert.equal(ya.dates.prototype_year.year,1954);
 assert.ok(actual.construction_attestations.some(a=>a.vehicle_id===ya.id&&a.date.year===1956));
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 for(const id of ['1951-bmw-r51-3','1952-bmw-r68'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1956);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1956 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,5);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1956 media preserves licensed local galleries and exposes unresolved image identification',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(Boolean));
 assert.equal(rows.filter(r=>r.photo).length,4);
 assert.equal(rows.reduce((n,r)=>n+Number(!!r.photo)+r.gallery.length,0),6);
 for(const row of rows){
  const media=actual.vehicles.find(v=>v.id===row.id).media;
  assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const photo of [row.photo,...row.gallery].filter(Boolean)){
   assert.equal(photo.license.status,'allowed');assert.ok(photo.author);assert.doesNotMatch(photo.author,/\{\{/);
   assert.match(photo.sourcePage,/commons.wikimedia.org\/wiki\/File:/);
   assert.equal(Object.keys(photo.local).length,3);
   for(const asset of Object.values(photo.local))await access(new URL('../public'+asset,import.meta.url));
  }
 }
 const yc=rows.find(r=>r.id==='1956-yamaha-yc1');assert.equal(yc.photo,null);assert.equal(yc.photoStatus,'none');assert.ok(yc.photoStatusNote);
 const r60=rows.find(r=>r.id==='1956-bmw-r60');assert.equal(r60.photo.match,'approximate');assert.match(r60.photo.reviewNote,/R60-2/);
 assert.match(rows.find(r=>r.id==='1956-norton-dominator99').photo.reviewNote,/1959/);
});
