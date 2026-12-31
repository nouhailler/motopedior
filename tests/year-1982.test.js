import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {integrate1982} from '../scripts/add-1982.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-401-before-1982.json','../data/migrations/catalogue-405-before-1983.json','../data/verified-1982.json','../data/research-1982.json','../public/motos.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1982 preserves existing records, source assertions and idempotence',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 for(const s of before.sources){const a=structuredClone(actual.sources.find(x=>x.id===s.id)),old=structuredClone(s);delete a.confirmed_fields;delete old.confirmed_fields;assert.deepEqual(a,old)}
 assert.equal(actual.vehicles.length,405);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);assert.deepEqual(integrate1982(actual,c,b,photos).inventory,actual);
});
test('1982 requires suitable dated construction evidence',()=>{
 for(const year of [null,1981,1983]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1982(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1982(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1983;assert.throws(()=>integrate1982(before,input,b),/Attestation annuelle/);
});
test('1982 keeps Japanese VF specifications, turbo markets and museum weights separate',()=>{
 const h=v('1982-honda-vf750s');assert.equal(h.technical.displacement_cc,748);assert.equal(h.technical.cylinders,4);assert.equal(h.technical.gears,6);assert.equal(h.technical.power_hp,72);assert.equal(h.technical.weight_kg,224);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1982);assert.ok(h.justifications.some(j=>/242 kg/.test(j.note)&&/219/.test(j.note)));
 const cx=v('1982-honda-cx500turbo');assert.equal(cx.technical.displacement_cc,497);assert.equal(cx.technical.cylinders,2);assert.equal(cx.technical.power_hp,null);assert.equal(cx.technical.weight_kg,null);assert.equal(cx.dates.production_start_year.year,null);assert.ok(cx.justifications.some(j=>/495/.test(j.note)&&/243 kg/.test(j.note)));
 const y=v('1982-yamaha-xj650turbo');assert.equal(y.technical.displacement_cc,653);assert.equal(y.technical.power_hp,85);assert.equal(y.technical.power_kw,62.5);assert.equal(y.technical.torque_nm,73.6);assert.equal(y.technical.weight_kg,225);assert.equal(y.presentation_date.year,1981);assert.equal(y.technical.gears,null);assert.match(y.technical.engine_type,/carburateurs/);
 const bmw=v('1982-bmw-r80st');assert.equal(bmw.technical.displacement_cc,797.5);assert.equal(bmw.technical.gears,5);assert.equal(bmw.technical.weight_kg,null);assert.equal(bmw.dates.production_start_year.year,1982);assert.equal(bmw.dates.production_end_year.year,1984);assert.ok(bmw.justifications.some(j=>/créé avec IA/.test(j.note)&&/798/.test(j.note)));
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
});
test('1982 only carries verified closed periods and preserves pending research',()=>{
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,3);assert.equal(periodStats(actual,1982,1982).documented,7);assert.equal(filterHistoricalVehicles(actual,{year:1982}).length,7);
 assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1976-bmw-r100rs','1977-kawasaki-z650','1978-honda-cbx']);
 for(const a of c.attestations){const raw=v(a.vehicle_id),scope=attestedVehicle(actual,raw,1982,1982);assert.equal(scope.documented_construction.year,1982);assert.equal(scope.technical.power_hp,null)}
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.equal(b.references.length,7);assert.ok(b.references.every(r=>r.decision!=='pending'));
});
test('1982 seed updates preserve edits and collections, with complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1982 media preserve per-file rights, editorial reservations and local assets',async()=>{
 for(const m of c.models){const row=photos.find(p=>p.id===m.id);assert.ok(row?.photo);assert.deepEqual(v(m.id).media.photo,row.photo);assert.deepEqual(v(m.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1982-yamaha-xj650turbo').media.photo.match,'approximate');assert.match(v('1982-yamaha-xj650turbo').media.photo.reviewNote,/1983/);assert.equal(v('1982-bmw-r80st').media.photo.match,'exact');assert.match(v('1982-bmw-r80st').media.photo.reviewNote,/photographié en juin 1983/);
 const a=await read('../data/photo-candidates-1982.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,5);assert.ok(a.editorialDecisions.some(d=>!d.approved));
});
