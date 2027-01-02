import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {integrate1989} from '../scripts/add-1989.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-429-before-1989.json','../data/migrations/catalogue-433-before-1990.json','../data/verified-1989.json','../data/research-1989.json','../public/motos.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1989 preserves existing records, source assertions and idempotence',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 for(const s of before.sources){const a=structuredClone(actual.sources.find(x=>x.id===s.id)),old=structuredClone(s);delete a.confirmed_fields;delete old.confirmed_fields;assert.deepEqual(a,old)}
 assert.equal(actual.vehicles.length,433);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);assert.deepEqual(integrate1989(actual,c,b,photos).inventory,actual);
});
test('1989 requires suitable dated construction evidence',()=>{
 for(const year of [null,1988,1990]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1989(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1989(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1990;assert.throws(()=>integrate1989(before,input,b),/Attestation annuelle/);
});
test('1989 scopes Japanese specifications and a dated K1 museum object',()=>{
 const h=v('1989-honda-cb1');assert.equal(h.technical.displacement_cc,399);assert.equal(h.technical.cylinders,4);assert.equal(h.technical.gears,6);assert.equal(h.technical.power_hp,57);assert.equal(h.technical.weight_kg,168);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1989);assert.ok(h.justifications.some(j=>/183 kg/.test(j.note)&&/Type II/.test(j.note)));
 const s=v('1989-suzuki-bandit400');assert.equal(s.technical.displacement_cc,398);assert.equal(s.technical.cylinders,4);assert.equal(s.technical.power_hp,59);assert.equal(s.technical.power_kw,43.4);assert.equal(s.technical.torque_nm,38.2);assert.equal(s.technical.weight_kg,168);assert.equal(s.technical.gears,6);assert.ok(s.justifications.some(j=>/172 kg/.test(j.note)&&/1995/.test(j.note)));
 const y=v('1989-yamaha-xtz750');assert.equal(y.technical.displacement_cc,749);assert.equal(y.technical.cylinders,2);assert.equal(y.technical.power_hp,70);assert.equal(y.technical.power_kw,51.5);assert.equal(y.technical.torque_nm,66.7);assert.equal(y.technical.weight_kg,195);assert.equal(y.technical.gears,null);assert.ok(y.justifications.some(j=>/NON QUALIFIÉE/.test(j.note)));
 const k=v('1989-bmw-k1');assert.equal(k.technical.displacement_cc,987);assert.equal(k.technical.cylinders,4);assert.equal(k.presentation_date.year,1988);assert.equal(k.dates.production_start_year.year,null);for(const f of ['power_hp','power_kw','torque_nm','weight_kg','gears'])assert.equal(k.technical[f],null);assert.ok(k.justifications.some(j=>/6365053/.test(j.note)&&/570 lb/.test(j.note)));
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
});
test('1989 only carries verified closed periods and preserves pending research',()=>{
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,2);assert.equal(periodStats(actual,1989,1989).documented,6);assert.equal(filterHistoricalVehicles(actual,{year:1989}).length,6);
 assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1983-bmw-k100','1985-bmw-k75c']);
 for(const a of c.attestations){const raw=v(a.vehicle_id),scope=attestedVehicle(actual,raw,1989,1989);assert.equal(scope.documented_construction.year,1989);assert.equal(scope.technical.power_hp,null)}
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.ok(!c.attestations.some(a=>a.vehicle_id==='1978-honda-cbx'));assert.equal(b.references.length,6);assert.ok(b.references.every(r=>r.decision!=='pending'));for(const id of ['1976-bmw-r100rs','1982-bmw-r80st','1977-kawasaki-z650'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 assert.deepEqual(actual.research_batches.find(b=>b.id==='historical-1984-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Suzuki GSX-R400 — première génération']);
});
test('1989 seed updates preserve edits and collections, with complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1989 media preserve per-file rights, editorial reservations and local assets',async()=>{
 for(const m of c.models){const row=photos.find(p=>p.id===m.id);assert.ok(row?.photo);assert.deepEqual(v(m.id).media.photo,row.photo);assert.deepEqual(v(m.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 for(const m of c.models)assert.equal(v(m.id).media.photo.match,'approximate');assert.match(v('1989-honda-cb1').media.gallery[0].reviewNote,/1990/);assert.match(v('1989-suzuki-bandit400').media.photo.reviewNote,/1992/);assert.match(v('1989-bmw-k1').media.photo.reviewNote,/1991/);
 const a=await read('../data/photo-candidates-1989.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);assert.ok(a.editorialDecisions.some(d=>!d.approved&&/CC SA/.test(d.note)));assert.ok(a.editorialDecisions.some(d=>!d.approved&&/125/.test(d.note)));
});
