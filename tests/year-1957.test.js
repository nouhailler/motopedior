import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1957} from '../scripts/add-1957.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-303-before-1957.json','../data/migrations/catalogue-308-before-1958.json','../data/verified-1957.json','../data/research-1957.json','../public/motos.json'].map(read));
test('1957 preserves previous records and repeated import has no effect',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,308);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1957(actual,c,b,photos).inventory,actual));
});
test('1957 rejects undated construction, patents and attestations outside the period',()=>{
 for(const year of [null,1956,1958]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1957(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1957(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1958;assert.throws(()=>integrate1957(before,input,b),/Attestation annuelle/);
});
test('1957 separates first series, nominal displacements and existing modern families',()=>{
 const s=periodStats(actual,1957,1957);assert.equal(s.documented,14);assert.equal(s.continued,9);
 assert.equal(c.models.length,5);assert.equal(c.attestations.length,9);
 assert.equal(filterHistoricalVehicles(actual,{year:1957}).length,14);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const xl=v('1957-harley-davidson-xl');assert.equal(xl.technical.displacement_cc,883);
 assert.equal(xl.manufacturer_id,actual.vehicles.find(v=>String(v.id)==='5').manufacturer_id);
 assert.equal(xl.dates.commercialization_year.year,1957);
 const dream=v('1957-honda-dream-c70');assert.equal(dream.technical.cylinders,2);
 assert.equal(dream.technical.displacement_cc,null);assert.equal(dream.dates.commercialization_year.year,1957);
 const yd=v('1957-yamaha-yd1');assert.equal(yd.technical.displacement_cc,247);assert.equal(yd.technical.cylinders,2);
 assert.equal(yd.dates.production_start_year.year,1957);assert.equal(yd.dates.commercialization_year.year,1957);
 const duc=v('1957-ducati-175sport');assert.equal(duc.technical.displacement_cc,174.5);
 assert.equal(duc.technical.power_hp,null);assert.equal(duc.dates.production_start_year.year,null);
 const t=v('1957-triumph-twentyone');assert.equal(t.technical.displacement_cc,348);assert.equal(t.technical.gears,4);
 assert.equal(t.dates.production_start_year.year,1957);
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 for(const id of ['1949-sunbeam-s8','1953-bmw-r25-3'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const m of c.models){assert.deepEqual(v(m.id).specializations,['road']);assert.equal(v(m.id).documented_construction.year,1957);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1957 seed upgrades preserve local edits and export all source links and annual attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,5);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);
 assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1957 media keeps rights, scoped photo notes and rejects the Cub substitution',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(Boolean));
 assert.equal(rows.filter(r=>r.photo).length,4);assert.equal(rows.reduce((n,r)=>n+Number(!!r.photo)+r.gallery.length,0),7);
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
 const h=rows.find(r=>r.id==='1957-honda-dream-c70');assert.equal(h.photo,null);assert.equal(h.photoStatus,'none');assert.match(h.photoStatusNote,/Cub/);
 const t=rows.find(r=>r.id==='1957-triumph-twentyone');assert.equal(t.photo.match,'approximate');
 assert.notEqual(t.photo.fileTitle,'File:Triumph Twenty One 1957.JPG');
 const review=JSON.parse(await readFile(new URL('../data/photo-reviews.json',import.meta.url),'utf8'))['1957-triumph-twentyone'];
 assert.equal(review.photos.find(p=>p.fileTitle==='File:Triumph Twenty One 1957.JPG').approved,false);
});
