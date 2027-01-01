import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {integrate1983} from '../scripts/add-1983.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-405-before-1983.json','../data/migrations/catalogue-409-before-1984.json','../data/verified-1983.json','../data/research-1983.json','../public/motos.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1983 preserves existing records, source assertions and idempotence',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 for(const s of before.sources){const a=structuredClone(actual.sources.find(x=>x.id===s.id)),old=structuredClone(s);delete a.confirmed_fields;delete old.confirmed_fields;assert.deepEqual(a,old)}
 assert.equal(actual.vehicles.length,409);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);assert.deepEqual(integrate1983(actual,c,b,photos).inventory,actual);
});
test('1983 requires suitable dated construction evidence',()=>{
 for(const year of [null,1982,1984]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1983(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1983(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1984;assert.throws(()=>integrate1983(before,input,b),/Attestation annuelle/);
});
test('1983 separates road V3, Gamma and YPVS generations, and naked K100 scope',()=>{
 const h=v('1983-honda-mvx250f');assert.equal(h.technical.displacement_cc,249);assert.equal(h.technical.cylinders,3);assert.equal(h.technical.gears,6);assert.equal(h.technical.power_hp,40);assert.equal(h.technical.weight_kg,138);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1983);assert.ok(h.justifications.some(j=>/155 kg/.test(j.note)&&/NS500/.test(j.note)));
 const s=v('1983-suzuki-rg250gamma');assert.equal(s.technical.displacement_cc,247);assert.equal(s.technical.cylinders,2);assert.equal(s.technical.power_hp,45);assert.equal(s.technical.power_kw,33.1);assert.equal(s.technical.torque_nm,37.3);assert.equal(s.technical.weight_kg,131);assert.equal(s.technical.gears,6);assert.ok(s.justifications.some(j=>/RG250E/.test(j.note)&&/RGV250/.test(j.note)));
 const y=v('1983-yamaha-rz250r');assert.equal(y.technical.displacement_cc,247);assert.equal(y.technical.power_hp,43);assert.equal(y.technical.power_kw,31.6);assert.equal(y.technical.torque_nm,33.3);assert.equal(y.technical.weight_kg,145);assert.equal(y.technical.gears,null);assert.match(y.technical.engine_type,/YPVS/);assert.ok(y.justifications.some(j=>/35 PS/.test(j.note)&&/sans qualification/.test(j.note)));
 const bmw=v('1983-bmw-k100');assert.equal(bmw.technical.displacement_cc,987);assert.equal(bmw.technical.cylinders,4);assert.equal(bmw.technical.gears,5);assert.equal(bmw.technical.weight_kg,null);assert.equal(bmw.technical.power_hp,90);assert.equal(bmw.dates.production_start_year.year,1983);assert.equal(bmw.dates.production_end_year.year,1990);assert.ok(bmw.justifications.some(j=>/créé avec IA/.test(j.note)&&/1982–1992/.test(j.note)&&/Peugeot/.test(j.note)));
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
});
test('1983 only carries verified closed periods and preserves pending research',()=>{
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,3);assert.equal(periodStats(actual,1983,1983).documented,7);assert.equal(filterHistoricalVehicles(actual,{year:1983}).length,7);
 assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1976-bmw-r100rs','1977-kawasaki-z650','1982-bmw-r80st']);
 for(const a of c.attestations){const raw=v(a.vehicle_id),scope=attestedVehicle(actual,raw,1983,1983);assert.equal(scope.documented_construction.year,1983);assert.equal(scope.technical.power_hp,null)}
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.ok(!c.attestations.some(a=>a.vehicle_id==='1978-honda-cbx'));assert.equal(b.references.length,7);assert.ok(b.references.every(r=>r.decision!=='pending'));
});
test('1983 seed updates preserve edits and collections, with complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1983 media preserve per-file rights, editorial reservations and local assets',async()=>{
 for(const m of c.models){const row=photos.find(p=>p.id===m.id);assert.ok(row?.photo);assert.deepEqual(v(m.id).media.photo,row.photo);assert.deepEqual(v(m.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1983-honda-mvx250f').media.photo.match,'exact');assert.equal(v('1983-suzuki-rg250gamma').media.photo.match,'exact');
 const oldReviews=await read('../data/photo-reviews.json');assert.ok(oldReviews['1980-yamaha-rz250'].photos.some(p=>p.fileTitle==='File:YAMAHA RZ250R 1987.jpg'&&!p.approved));assert.equal(v('1983-yamaha-rz250r').media.photo.match,'approximate');assert.match(v('1983-yamaha-rz250r').media.photo.reviewNote,/1987/);assert.equal(v('1983-bmw-k100').media.photo.match,'approximate');
 const a=await read('../data/photo-candidates-1983.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,5);assert.ok(a.editorialDecisions.some(d=>!d.approved));
});
