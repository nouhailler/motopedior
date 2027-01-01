import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {integrate1987} from '../scripts/add-1987.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-421-before-1987.json','../data/migrations/catalogue-425-before-1988.json','../data/verified-1987.json','../data/research-1987.json','../public/motos.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1987 preserves existing records, source assertions and idempotence',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 for(const s of before.sources){const a=structuredClone(actual.sources.find(x=>x.id===s.id)),old=structuredClone(s);delete a.confirmed_fields;delete old.confirmed_fields;assert.deepEqual(a,old)}
 assert.equal(actual.vehicles.length,425);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);assert.deepEqual(integrate1987(actual,c,b,photos).inventory,actual);
});
test('1987 requires suitable dated construction evidence',()=>{
 for(const year of [null,1986,1988]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1987(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1987(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1988;assert.throws(()=>integrate1987(before,input,b),/Attestation annuelle/);
});
test('1987 separates initial Japanese RC30, Suzuki generations and KLR variants',()=>{
 const h=v('1987-honda-vfr750r');assert.equal(h.technical.displacement_cc,748);assert.equal(h.technical.cylinders,4);assert.equal(h.technical.gears,6);assert.equal(h.technical.power_hp,77);assert.equal(h.technical.weight_kg,180);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1987);assert.ok(h.justifications.some(j=>/201 kg/.test(j.note)&&/1000 unités/.test(j.note)));
 const s=v('1987-suzuki-gsxr250');assert.equal(s.technical.displacement_cc,248);assert.equal(s.technical.cylinders,4);assert.equal(s.technical.power_hp,45);assert.equal(s.technical.power_kw,33.1);assert.equal(s.technical.torque_nm,24.5);assert.equal(s.technical.weight_kg,138);assert.equal(s.technical.gears,6);assert.ok(s.justifications.some(j=>/143 kg/.test(j.note)&&/2017/.test(j.note)));
 const y=v('1987-yamaha-fzr1000');assert.equal(y.technical.displacement_cc,989);assert.equal(y.technical.cylinders,4);assert.equal(y.technical.power_hp,135);assert.equal(y.technical.power_kw,99.3);assert.equal(y.technical.torque_nm,102);assert.equal(y.technical.weight_kg,229);assert.equal(y.technical.gears,null);assert.ok(y.justifications.some(j=>/NON QUALIFIÉE/.test(j.note)&&/EXUP 1989/.test(j.note)));
 const k=v('1987-kawasaki-klr650');assert.equal(k.technical.displacement_cc,652);assert.equal(k.technical.cylinders,1);assert.equal(k.technical.gears,5);assert.deepEqual(k.specializations,['road','off_road']);for(const f of ['power_hp','power_kw','torque_nm','weight_kg'])assert.equal(k.technical[f],null);assert.equal(k.dates.production_end_year.year,null);assert.ok(k.justifications.some(j=>/Tengai/.test(j.note)&&/injection\/ABS/.test(j.note)));
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
});
test('1987 only carries verified closed periods and preserves pending research',()=>{
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,2);assert.equal(periodStats(actual,1987,1987).documented,6);assert.equal(filterHistoricalVehicles(actual,{year:1987}).length,6);
 assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1983-bmw-k100','1985-bmw-k75c']);
 for(const a of c.attestations){const raw=v(a.vehicle_id),scope=attestedVehicle(actual,raw,1987,1987);assert.equal(scope.documented_construction.year,1987);assert.equal(scope.technical.power_hp,null)}
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.ok(!c.attestations.some(a=>a.vehicle_id==='1978-honda-cbx'));assert.equal(b.references.length,6);assert.ok(b.references.every(r=>r.decision!=='pending'));for(const id of ['1976-bmw-r100rs','1982-bmw-r80st','1977-kawasaki-z650'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 assert.deepEqual(actual.research_batches.find(b=>b.id==='historical-1984-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Suzuki GSX-R400 — première génération']);
});
test('1987 seed updates preserve edits and collections, with complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1987 media preserve per-file rights, editorial reservations and local assets',async()=>{
 for(const m of c.models){const row=photos.find(p=>p.id===m.id);assert.ok(row?.photo);assert.deepEqual(v(m.id).media.photo,row.photo);assert.deepEqual(v(m.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 for(const m of c.models)assert.equal(v(m.id).media.photo.match,'approximate');assert.match(v('1987-suzuki-gsxr250').media.photo.reviewNote,/1987/);assert.match(v('1987-yamaha-fzr1000').media.photo.reviewNote,/1988/);const k=v('1987-kawasaki-klr650').media.photo;assert.equal(k.license.name,'CC BY-SA 3.0 DE');assert.equal(k.license.url,'https://creativecommons.org/licenses/by-sa/3.0/de/');
 const a=await read('../data/photo-candidates-1987.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);assert.ok(a.editorialDecisions.some(d=>!d.approved));
});
