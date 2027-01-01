import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {integrate1986} from '../scripts/add-1986.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-417-before-1986.json','../data/migrations/catalogue-421-before-1987.json','../data/verified-1986.json','../data/research-1986.json','../public/motos.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1986 preserves existing records, source assertions and idempotence',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 for(const s of before.sources){const a=structuredClone(actual.sources.find(x=>x.id===s.id)),old=structuredClone(s);delete a.confirmed_fields;delete old.confirmed_fields;assert.deepEqual(a,old)}
 assert.equal(actual.vehicles.length,421);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);assert.deepEqual(integrate1986(actual,c,b,photos).inventory,actual);
});
test('1986 requires suitable dated construction evidence',()=>{
 for(const year of [null,1985,1987]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1986(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1986(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1987;assert.throws(()=>integrate1986(before,input,b),/Attestation annuelle/);
});
test('1986 separates initial versions, source columns and ambiguous export tables',()=>{
 const h=v('1986-honda-vfr750f');assert.equal(h.technical.displacement_cc,748);assert.equal(h.technical.cylinders,4);assert.equal(h.technical.gears,6);assert.equal(h.technical.power_hp,77);assert.equal(h.technical.weight_kg,199);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1986);assert.ok(h.justifications.some(j=>/221 kg/.test(j.note)&&/NC21/.test(j.note)));
 const s=v('1986-suzuki-gsxr1100');assert.equal(s.technical.displacement_cc,1052);assert.equal(s.technical.power_hp,130);assert.equal(s.technical.power_kw,95.6);assert.equal(s.technical.torque_nm,101);assert.equal(s.technical.weight_kg,197);assert.equal(s.technical.gears,5);assert.match(s.technical.cooling,/SACS/);assert.ok(s.justifications.some(j=>/1127/.test(j.note)&&/1074/.test(j.note)));
 const y=v('1986-yamaha-fzx750');assert.equal(y.technical.displacement_cc,749);assert.equal(y.technical.cylinders,4);assert.equal(y.technical.gears,6);for(const f of ['power_hp','power_kw','torque_nm','weight_kg'])assert.equal(y.technical[f],null);assert.ok(y.justifications.some(j=>/1990/.test(j.note)&&/226 kg/.test(j.note)&&/87 PS/.test(j.note)));
 const k=v('1986-kawasaki-gtr1000');assert.equal(k.technical.displacement_cc,997);assert.equal(k.technical.cylinders,4);assert.equal(k.technical.gears,6);for(const f of ['power_hp','power_kw','torque_nm','weight_kg'])assert.equal(k.technical[f],null);assert.equal(k.dates.production_end_year.year,null);assert.ok(k.justifications.some(j=>/1986–2006/.test(j.note)&&/1400GTR/.test(j.note)));
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
});
test('1986 only carries verified closed periods and preserves pending research',()=>{
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,2);assert.equal(periodStats(actual,1986,1986).documented,6);assert.equal(filterHistoricalVehicles(actual,{year:1986}).length,6);
 assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1983-bmw-k100','1985-bmw-k75c']);
 for(const a of c.attestations){const raw=v(a.vehicle_id),scope=attestedVehicle(actual,raw,1986,1986);assert.equal(scope.documented_construction.year,1986);assert.equal(scope.technical.power_hp,null)}
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.ok(!c.attestations.some(a=>a.vehicle_id==='1978-honda-cbx'));assert.equal(b.references.length,6);assert.ok(b.references.every(r=>r.decision!=='pending'));for(const id of ['1976-bmw-r100rs','1982-bmw-r80st','1977-kawasaki-z650'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 assert.deepEqual(actual.research_batches.find(b=>b.id==='historical-1984-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Suzuki GSX-R400 — première génération']);
});
test('1986 seed updates preserve edits and collections, with complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1986 media preserve per-file rights, editorial reservations and local assets',async()=>{
 for(const m of c.models){const row=photos.find(p=>p.id===m.id);assert.ok(row?.photo);assert.deepEqual(v(m.id).media.photo,row.photo);assert.deepEqual(v(m.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 for(const m of c.models)assert.equal(v(m.id).media.photo.match,'approximate');assert.match(v('1986-suzuki-gsxr1100').media.photo.reviewNote,/1987/);assert.match(v('1986-yamaha-fzx750').media.photo.reviewNote,/1987/);assert.match(v('1986-honda-vfr750f').media.gallery[0].reviewNote,/1987/);
 const a=await read('../data/photo-candidates-1986.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);assert.ok(a.editorialDecisions.some(d=>!d.approved));
});
