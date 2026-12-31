import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {integrate1981} from '../scripts/add-1981.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-397-before-1981.json','../data/migrations/catalogue-401-before-1982.json','../data/verified-1981.json','../data/research-1981.json','../public/motos.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1981 preserves existing records, source assertions and idempotence',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 for(const s of before.sources){const a=structuredClone(actual.sources.find(x=>x.id===s.id)),old=structuredClone(s);delete a.confirmed_fields;delete old.confirmed_fields;assert.deepEqual(a,old)}
 assert.equal(actual.vehicles.length,401);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);assert.deepEqual(integrate1981(actual,c,b,photos).inventory,actual);
});
test('1981 requires suitable dated construction evidence',()=>{
 for(const year of [null,1980,1982]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1981(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1981(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1982;assert.throws(()=>integrate1981(before,input,b),/Attestation annuelle/);
});
test('1981 separates launch, presentation, units and later variants',()=>{
 const h=v('1981-honda-cbx400f');assert.equal(h.technical.displacement_cc,399);assert.equal(h.technical.cylinders,4);assert.equal(h.technical.gears,6);assert.equal(h.technical.power_hp,48);assert.equal(h.technical.weight_kg,173);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1981);assert.ok(h.justifications.some(j=>/189 kg/.test(j.note)&&/Integra 1982/.test(j.note)));
 const s=v('1981-suzuki-katana');assert.equal(s.technical.displacement_cc,1074);assert.equal(s.technical.power_hp,111);assert.equal(s.technical.power_kw,81.6);assert.equal(s.technical.torque_nm,96.1);assert.equal(s.technical.weight_kg,232);assert.equal(s.presentation_date.year,1980);assert.equal(s.dates.production_start_year.year,1981);assert.equal(s.dates.prototype_year.year,null);
 const y=v('1981-yamaha-xv750');assert.equal(y.technical.displacement_cc,748);assert.equal(y.technical.power_hp,60);assert.equal(y.technical.torque_nm,62.8);assert.equal(y.technical.weight_kg,212);assert.equal(y.technical.gears,null);assert.ok(y.justifications.some(j=>/sans qualification/.test(j.note)));
 const k=v('1981-kawasaki-gpz1100');assert.equal(k.presentation_date.year,1980);for(const f of ['displacement_cc','weight_kg','power_hp','torque_nm','gears'])assert.equal(k.technical[f],null);assert.ok(k.justifications.some(j=>/B1 sans/.test(j.note)&&/B2 1982/.test(j.note)&&/120 PS/.test(j.note)));
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
});
test('1981 only carries verified closed periods and preserves pending research',()=>{
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,3);assert.equal(periodStats(actual,1981,1981).documented,7);assert.equal(filterHistoricalVehicles(actual,{year:1981}).length,7);
 assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1976-bmw-r100rs','1977-kawasaki-z650','1978-honda-cbx']);
 for(const a of c.attestations){const raw=v(a.vehicle_id),scope=attestedVehicle(actual,raw,1981,1981);assert.equal(scope.documented_construction.year,1981);assert.equal(scope.technical.power_hp,null)}
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.equal(b.references.length,7);assert.ok(b.references.every(r=>r.decision!=='pending'));
});
test('1981 seed updates preserve edits and collections, with complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1981 media preserve per-file rights, editorial reservations and local assets',async()=>{
 for(const m of c.models){const row=photos.find(p=>p.id===m.id);assert.ok(row?.photo);assert.deepEqual(v(m.id).media.photo,row.photo);assert.deepEqual(v(m.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1981-yamaha-xv750').media.photo.match,'approximate');assert.match(v('1981-yamaha-xv750').media.photo.reviewNote,/Millésime précis non fourni/);assert.equal(v('1981-kawasaki-gpz1100').media.photo.match,'exact');assert.match(v('1981-kawasaki-gpz1100').media.photo.reviewNote,/B1/);
 const a=await read('../data/photo-candidates-1981.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,5);assert.ok(a.editorialDecisions.some(d=>!d.approved));
});
