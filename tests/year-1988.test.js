import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {integrate1988} from '../scripts/add-1988.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-425-before-1988.json','../data/migrations/catalogue-429-before-1989.json','../data/verified-1988.json','../data/research-1988.json','../public/motos.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1988 preserves existing records, source assertions and idempotence',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 for(const s of before.sources){const a=structuredClone(actual.sources.find(x=>x.id===s.id)),old=structuredClone(s);delete a.confirmed_fields;delete old.confirmed_fields;assert.deepEqual(a,old)}
 assert.equal(actual.vehicles.length,429);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);assert.deepEqual(integrate1988(actual,c,b,photos).inventory,actual);
});
test('1988 requires suitable dated construction evidence',()=>{
 for(const year of [null,1987,1989]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1988(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1988(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1989;assert.throws(()=>integrate1988(before,input,b),/Attestation annuelle/);
});
test('1988 keeps RD03 separate from XRV750 and separates Gold Wing from Accord table',()=>{
 const h=v('1988-honda-xrv650');assert.equal(h.technical.displacement_cc,647);assert.equal(h.technical.cylinders,2);assert.equal(h.technical.gears,5);assert.equal(h.technical.power_hp,52);assert.equal(h.technical.weight_kg,195);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1988);assert.ok(h.justifications.some(j=>/221 kg/.test(j.note)&&/XRV750 id12/.test(j.note)));assert.equal(v('12').name,'XRV750 Africa Twin');assert.deepEqual(v('12'),before.vehicles.find(v=>v.id==='12'));
 const g=v('1988-honda-gl1500');assert.equal(g.technical.displacement_cc,1520);assert.equal(g.technical.cylinders,6);assert.equal(g.technical.gears,5);assert.equal(g.technical.power_hp,97);assert.equal(g.technical.weight_kg,360);assert.equal(g.technical.power_kw,null);assert.equal(g.technical.torque_nm,null);assert.equal(g.dates.commercialization_year.year,1988);assert.ok(g.justifications.some(j=>/391 kg/.test(j.note)&&/SAE/.test(j.note)&&/1955 cm³/.test(j.note)&&/cinq|Cinq/.test(j.note)));
 const r=v('1988-suzuki-rgv250');assert.equal(r.technical.displacement_cc,249);assert.equal(r.technical.cylinders,2);assert.equal(r.technical.power_hp,45);assert.equal(r.technical.power_kw,33.1);assert.equal(r.technical.torque_nm,37.3);assert.equal(r.technical.weight_kg,128);assert.equal(r.technical.gears,6);assert.match(r.technical.engine_type,/90°/);assert.ok(r.justifications.some(j=>/70°/.test(j.note)&&/125 kg/.test(j.note)));
 const t=v('1988-yamaha-tdr250');assert.equal(t.technical.displacement_cc,249);assert.equal(t.technical.cylinders,2);assert.equal(t.technical.power_hp,45);assert.equal(t.technical.power_kw,33.1);assert.equal(t.technical.torque_nm,35.3);assert.equal(t.technical.weight_kg,134);assert.equal(t.technical.gears,null);assert.deepEqual(t.specializations,['road','off_road']);assert.ok(t.justifications.some(j=>/NON QUALIFIÉE/.test(j.note)&&/PREMIER prototype/.test(j.note)));
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
});
test('1988 only carries verified closed periods and preserves pending research',()=>{
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,2);assert.equal(periodStats(actual,1988,1988).documented,6);assert.equal(filterHistoricalVehicles(actual,{year:1988}).length,6);
 assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1983-bmw-k100','1985-bmw-k75c']);
 for(const a of c.attestations){const raw=v(a.vehicle_id),scope=attestedVehicle(actual,raw,1988,1988);assert.equal(scope.documented_construction.year,1988);assert.equal(scope.technical.power_hp,null)}
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.ok(!c.attestations.some(a=>a.vehicle_id==='1978-honda-cbx'));assert.equal(b.references.length,6);assert.ok(b.references.every(r=>r.decision!=='pending'));for(const id of ['1976-bmw-r100rs','1982-bmw-r80st','1977-kawasaki-z650'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 assert.deepEqual(actual.research_batches.find(b=>b.id==='historical-1984-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Suzuki GSX-R400 — première génération']);
});
test('1988 seed updates preserve edits and collections, with complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1988 media preserve per-file rights, editorial reservations and local assets',async()=>{
 for(const m of c.models){const row=photos.find(p=>p.id===m.id);assert.ok(row?.photo);assert.deepEqual(v(m.id).media.photo,row.photo);assert.deepEqual(v(m.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 for(const m of c.models)assert.equal(v(m.id).media.photo.match,'approximate');assert.match(v('1988-honda-xrv650').media.photo.reviewNote,/export/);assert.match(v('1988-honda-gl1500').media.photo.reviewNote,/1988/);assert.match(v('1988-yamaha-tdr250').media.gallery[0].reviewNote,/1990/);
 const a=await read('../data/photo-candidates-1988.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);assert.ok(a.editorialDecisions.some(d=>!d.approved&&/GFDL/.test(d.note)));assert.ok(a.editorialDecisions.some(d=>!d.approved&&/VJ22/.test(d.note)));
});
