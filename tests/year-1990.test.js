import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {integrate1990} from '../scripts/add-1990.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-433-before-1990.json','../public/inventory.json','../data/verified-1990.json','../data/research-1990.json','../public/motos.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1990 preserves existing records, source assertions and idempotence',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 for(const s of before.sources){const a=structuredClone(actual.sources.find(x=>x.id===s.id)),old=structuredClone(s);delete a.confirmed_fields;delete old.confirmed_fields;assert.deepEqual(a,old)}
 assert.equal(actual.vehicles.length,437);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);assert.deepEqual(integrate1990(actual,c,b,photos).inventory,actual);
});
test('1990 requires suitable dated construction evidence',()=>{
 for(const year of [null,1989,1991]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1990(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1990(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1991;assert.throws(()=>integrate1990(before,input,b),/Attestation annuelle/);
});
test('1990 distinguishes engine generations, market figures and qualified masses',()=>{
 const h=v('1990-honda-nsr250r');assert.equal(h.technical.displacement_cc,249);assert.equal(h.technical.cylinders,2);assert.equal(h.technical.gears,6);assert.equal(h.technical.power_hp,45);assert.equal(h.technical.weight_kg,132);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1990);assert.match(h.technical.engine_type,/carburateurs/);assert.ok(h.justifications.some(j=>/151 kg/.test(j.note)&&/HUMIDE/.test(j.note)&&/SE 1991/.test(j.note)));
 const s=v('1990-suzuki-vx800');assert.equal(s.technical.displacement_cc,805);assert.equal(s.technical.cylinders,2);assert.equal(s.technical.cooling,'Liquide');assert.equal(s.technical.power_hp,57);assert.equal(s.technical.power_kw,41.9);assert.equal(s.technical.torque_nm,68.6);assert.equal(s.technical.weight_kg,213);assert.equal(s.technical.gears,5);assert.ok(s.justifications.some(j=>/À SEC/.test(j.note)&&/arbre/.test(j.note)));
 const y=v('1990-yamaha-r1z');assert.equal(y.technical.displacement_cc,249);assert.equal(y.technical.cylinders,2);assert.equal(y.technical.power_hp,45);assert.equal(y.technical.power_kw,33.1);assert.equal(y.technical.torque_nm,36.3);assert.equal(y.technical.weight_kg,133);assert.equal(y.technical.gears,null);assert.ok(y.justifications.some(j=>/NON QUALIFIÉE/.test(j.note)&&/YZF-R1/.test(j.note)));
 const k=v('1990-kawasaki-zzr1100');assert.equal(k.technical.displacement_cc,1052);assert.equal(k.technical.cylinders,4);assert.equal(k.technical.power_kw,97);for(const f of ['power_hp','torque_nm','weight_kg','gears'])assert.equal(k.technical[f],null);assert.ok(k.justifications.some(j=>/Marché/.test(j.note)&&/1993/.test(j.note)));
 for(const m of c.models){assert.equal(v(m.id).dates.prototype_year.year,null);assert.equal(v(m.id).dates.production_start_year.year,null)}
});
test('1990 only carries verified closed periods and preserves pending research',()=>{
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,2);assert.equal(periodStats(actual,1990,1990).documented,6);assert.equal(filterHistoricalVehicles(actual,{year:1990}).length,6);
 assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1983-bmw-k100','1985-bmw-k75c']);
 for(const a of c.attestations){const raw=v(a.vehicle_id),scope=attestedVehicle(actual,raw,1990,1990);assert.equal(scope.documented_construction.year,1990);assert.equal(scope.technical.power_hp,null)}
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.ok(!c.attestations.some(a=>a.vehicle_id==='1978-honda-cbx'));assert.equal(b.references.length,6);assert.ok(b.references.every(r=>r.decision!=='pending'));for(const id of ['1976-bmw-r100rs','1982-bmw-r80st','1977-kawasaki-z650'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 assert.deepEqual(actual.research_batches.find(b=>b.id==='historical-1984-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Suzuki GSX-R400 — première génération']);
});
test('1990 seed updates preserve edits and collections, with complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1990 media preserve per-file rights, editorial reservations and local assets',async()=>{
 for(const m of c.models){const row=photos.find(p=>p.id===m.id);assert.ok(row?.photo);assert.deepEqual(v(m.id).media.photo,row.photo);assert.deepEqual(v(m.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 for(const m of c.models)assert.equal(v(m.id).media.photo.match,'approximate');assert.match(v('1990-honda-nsr250r').media.photo.reviewNote,/1991/);assert.match(v('1990-honda-nsr250r').media.photo.reviewNote,/embrayage sec/);assert.match(v('1990-kawasaki-zzr1100').media.gallery[0].reviewNote,/1992/);
 const a=await read('../data/photo-candidates-1990.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);assert.ok(a.editorialDecisions.some(d=>!d.approved&&/MC18/.test(d.note)));assert.ok(a.editorialDecisions.some(d=>!d.approved&&/Attribution à clarifier/.test(d.note)));assert.ok(a.editorialDecisions.some(d=>!d.approved&&/PDF/.test(d.note)));
});
