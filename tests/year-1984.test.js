import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {integrate1984} from '../scripts/add-1984.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-409-before-1984.json','../data/migrations/catalogue-413-before-1985.json','../data/verified-1984.json','../data/research-1984.json','../public/motos.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1984 preserves existing records, source assertions and idempotence',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 for(const s of before.sources){const a=structuredClone(actual.sources.find(x=>x.id===s.id)),old=structuredClone(s);delete a.confirmed_fields;delete old.confirmed_fields;assert.deepEqual(a,old)}
 assert.equal(actual.vehicles.length,413);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);assert.deepEqual(integrate1984(actual,c,b,photos).inventory,actual);
});
test('1984 requires suitable dated construction evidence',()=>{
 for(const year of [null,1983,1985]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1984(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1984(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1985;assert.throws(()=>integrate1984(before,input,b),/Attestation annuelle/);
});
test('1984 separates F and R, popup Katana, Japanese RZV and GPz markets',()=>{
 const h=v('1984-honda-ns250r');assert.equal(h.technical.displacement_cc,249);assert.equal(h.technical.cylinders,2);assert.equal(h.technical.gears,6);assert.equal(h.technical.power_hp,45);assert.equal(h.technical.weight_kg,144);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1984);assert.ok(h.justifications.some(j=>/161 kg/.test(j.note)&&/ALUMINIUM/.test(j.note)&&/TA07/.test(j.note)));
 const s=v('1984-suzuki-gsx750s');assert.equal(s.technical.displacement_cc,747);assert.equal(s.technical.cylinders,4);assert.equal(s.technical.power_hp,77);assert.equal(s.technical.power_kw,56.6);assert.equal(s.technical.torque_nm,62.8);assert.equal(s.technical.weight_kg,212);assert.equal(s.technical.gears,5);assert.ok(s.justifications.some(j=>/69 PS/.test(j.note)&&/1074/.test(j.note)));
 const y=v('1984-yamaha-rzv500r');assert.equal(y.technical.displacement_cc,499);assert.equal(y.technical.cylinders,4);assert.equal(y.technical.power_hp,64);assert.equal(y.technical.power_kw,47.1);assert.equal(y.technical.torque_nm,55.9);assert.equal(y.technical.weight_kg,173);assert.equal(y.technical.gears,null);assert.ok(y.justifications.some(j=>/88 PS/.test(j.note)&&/sans qualification/.test(j.note)));
 const k=v('1984-kawasaki-gpz900r');assert.equal(k.technical.displacement_cc,908);assert.equal(k.technical.cylinders,4);assert.equal(k.technical.gears,6);for(const f of ['weight_kg','power_hp','power_kw','torque_nm'])assert.equal(k.technical[f],null);assert.equal(k.dates.commercialization_year.year,1984);assert.equal(k.dates.production_end_year.year,null);assert.ok(k.justifications.some(j=>/1986/.test(j.note)&&/A16/.test(j.note)));
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
});
test('1984 only carries verified closed periods and preserves pending research',()=>{
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,3);assert.equal(periodStats(actual,1984,1984).documented,7);assert.equal(filterHistoricalVehicles(actual,{year:1984}).length,7);
 assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1976-bmw-r100rs','1982-bmw-r80st','1983-bmw-k100']);
 for(const a of c.attestations){const raw=v(a.vehicle_id),scope=attestedVehicle(actual,raw,1984,1984);assert.equal(scope.documented_construction.year,1984);assert.equal(scope.technical.power_hp,null)}
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.ok(!c.attestations.some(a=>a.vehicle_id==='1978-honda-cbx'));assert.equal(b.references.length,8);assert.deepEqual(b.references.filter(r=>r.decision==='pending').map(r=>r.name),['Suzuki GSX-R400 — première génération']);assert.ok(!v('1984-suzuki-gsxr400'));assert.ok(!c.attestations.some(a=>a.vehicle_id==='1977-kawasaki-z650'));
});
test('1984 seed updates preserve edits and collections, with complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1984 media preserve per-file rights, editorial reservations and local assets',async()=>{
 for(const m of c.models){const row=photos.find(p=>p.id===m.id);assert.ok(row?.photo);assert.deepEqual(v(m.id).media.photo,row.photo);assert.deepEqual(v(m.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1984-honda-ns250r').media.photo.match,'exact');assert.equal(v('1984-kawasaki-gpz900r').media.photo.match,'exact');assert.equal(v('1984-suzuki-gsx750s').media.photo.match,'approximate');assert.equal(v('1984-yamaha-rzv500r').media.photo.match,'approximate');
 const a=await read('../data/photo-candidates-1984.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);assert.equal(a.editorialDecisions.filter(d=>d.modelId==='1984-suzuki-gsxr400'&&d.approved).length,0);assert.ok(a.editorialDecisions.some(d=>d.fileTitle==='File:Suzuki GSXR400.png'&&!d.approved));assert.ok(a.editorialDecisions.some(d=>!d.approved));
});
