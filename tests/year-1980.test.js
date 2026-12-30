import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1980} from '../scripts/add-1980.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1980;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-393-before-1980.json','../data/migrations/catalogue-397-before-1981.json','../data/verified-1980.json','../data/research-1980.json','../public/motos.json'].map(read));
test('1980 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,397);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1980(actual,c,b,photos).inventory,actual));
});
test('1980 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1979,1981]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1980(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1980(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1981;assert.throws(()=>integrate1980(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1980 separates RS and RS-Z, RZ presentation and sales, and TSCC source conflicts',()=>{
 assert.equal(c.models.length,4);assert.equal(periodStats(actual,Y,Y).documented,10);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,10);
 const h=v('1980-honda-cb250rs');assert.equal(h.technical.displacement_cc,248);assert.equal(h.technical.cylinders,1);assert.equal(h.technical.gears,5);assert.equal(h.technical.starting,'Kick');assert.equal(h.technical.power_hp,25);assert.equal(h.technical.weight_kg,128);assert.equal(h.technical.torque_nm,null);assert.equal(h.dates.commercialization_year.year,1980);assert.ok(h.justifications.some(j=>/À SEC/.test(j.note)));assert.ok(h.justifications.some(j=>/139 kg/.test(j.note)));assert.ok(h.justifications.some(j=>/26 PS/.test(j.note)));
 const r=v('1980-yamaha-rz250');assert.equal(r.technical.displacement_cc,247);assert.equal(r.technical.cylinders,2);assert.equal(r.technical.power_hp,35);assert.equal(r.technical.power_kw,25.7);assert.equal(r.technical.torque_nm,29.4);assert.equal(r.technical.weight_kg,139);assert.equal(r.presentation_date.year,1979);assert.equal(r.dates.commercialization_year.year,1980);assert.equal(r.dates.prototype_year.year,null);assert.ok(r.justifications.some(j=>/mars 1981/.test(j.note)));
 const s=v('1980-suzuki-gsx1100e');assert.equal(s.technical.displacement_cc,1074);assert.equal(s.technical.cylinders,4);assert.equal(s.technical.gears,5);assert.equal(s.technical.power_hp,null);assert.equal(s.technical.power_kw,null);assert.equal(s.technical.weight_kg,null);assert.equal(s.technical.torque_nm,null);assert.match(s.technical.engine_type,/TSCC/);assert.ok(s.justifications.some(j=>/105 PS/.test(j.note)&&/100 PS/.test(j.note)));assert.ok(s.justifications.some(j=>/266 kg/.test(j.note)&&/243 kg/.test(j.note)));
 const x=v('1980-yamaha-xt250');assert.equal(x.technical.displacement_cc,249);assert.equal(x.technical.cylinders,1);assert.equal(x.technical.power_hp,21);assert.equal(x.technical.power_kw,15.4);assert.equal(x.technical.torque_nm,19.6);assert.equal(x.technical.weight_kg,114);assert.ok(x.specializations.includes('off_road'));assert.ok(x.justifications.some(j=>/sans qualification/.test(j.note)));
});
test('1980 reuses BMW id 8 with scoped proof while preserving its unreviewed original record',()=>{
 assert.equal(c.attestations.length,6);assert.equal(periodStats(actual,Y,Y).continued,6);assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1976-bmw-r100rs','1977-kawasaki-z650','1978-honda-cbx','1979-ducati-pantah500','1979-honda-cb900f','8']);
 const raw=v('8');assert.equal(raw.review.status,'unreviewed');assert.equal(raw.existence_verified,false);assert.equal(raw.dates.production_start_year.year,null);const scoped=attestedVehicle(actual,raw,Y,Y);assert.equal(scoped.existence_verified,true);assert.equal(scoped.review.status,'verified');assert.equal(scoped.historical_status,'production');assert.equal(scoped.documented_construction.year,1980);assert.equal(scoped.technical.power_hp,null);assert.ok(!v('1980-bmw-r80gs'));assert.match(c.attestations.find(a=>a.vehicle_id==='8').note,/1981/);
 for(const id of ['1973-bmw-r90s','1976-yamaha-gx750','1976-suzuki-gs750','1977-suzuki-gs550','1979-kawasaki-z1300','1979-yamaha-tz350'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 assert.equal(b.references.length,10);assert.ok(b.references.every(r=>r.decision!=='pending'));for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.deepEqual(actual.research_batches.find(x=>x.id==='historical-1975-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Yamaha TT500']);
});
test('1980 seed preserves local edits, collections and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:['8',local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);assert.ok(r.inventory.construction_attestations.some(a=>a.vehicle_id==='8'&&a.date.year===1980));
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1980 photos retain individual rights and exclude RS-Z, YPVS and modern XT substitutions',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1980-honda-cb250rs').media.photo.match,'exact');assert.equal(v('1980-yamaha-rz250').media.photo.match,'exact');assert.equal(v('1980-yamaha-xt250').media.photo.match,'exact');assert.equal(v('1980-suzuki-gsx1100e').media.photo.match,'approximate');assert.match(v('1980-suzuki-gsx1100e').media.photo.reviewNote,/1981/);
 const reviews=await read('../data/photo-reviews.json');assert.ok(reviews['1980-yamaha-rz250'].photos.some(p=>p.fileTitle.includes('1987')&&!p.approved));assert.ok(reviews['1980-yamaha-xt250'].photos.some(p=>p.fileTitle.includes('2008')&&!p.approved));const a=await read('../data/photo-candidates-1980.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);
});
