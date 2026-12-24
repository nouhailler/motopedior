import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1968} from '../scripts/add-1968.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1968;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-348-before-1968.json','../data/migrations/catalogue-352-before-1969.json','../data/verified-1968.json','../data/research-1968.json','../public/motos.json'].map(read));
test('1968 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,352);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1968(actual,c,b,photos).inventory,actual));
});
test('1968 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1967,1969]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1968(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1968(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1969;assert.throws(()=>integrate1968(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1968 keeps initial CB250, DT-1, HS1 and T500 specifications separate',()=>{
 assert.equal(periodStats(actual,Y,Y).documented,9);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,9);
 const z=v('1968-honda-cb250');assert.equal(z.dates.commercialization_year.year,1968);assert.equal(z.technical.displacement_cc,null);assert.equal(z.technical.power_hp,30);assert.ok(z.relationships.some(r=>r.target_id==='1960-honda-cb72'));
 const d=v('1968-yamaha-dt1');assert.equal(d.technical.displacement_cc,246);assert.equal(d.technical.cylinders,1);assert.equal(d.technical.power_hp,18.5);assert.equal(d.technical.torque_nm,22.6);assert.deepEqual(d.specializations,['road','off_road']);
 const a=v('1968-yamaha-hs1');assert.equal(a.technical.displacement_cc,89);assert.equal(a.technical.cylinders,2);assert.equal(a.technical.gears,5);assert.equal(a.technical.power_hp,10.5);
 const k=v('1968-suzuki-t500');assert.equal(k.technical.displacement_cc,492);assert.equal(k.technical.weight_kg,193);assert.equal(k.technical.power_hp,47);assert.equal(k.technical.torque_nm,53.9);assert.equal(k.dates.commercialization_year.year,null);
 for(const m of c.models){assert.equal(v(m.id).dates.prototype_year.year,null);assert.equal(v(m.id).documented_construction.year,Y)}
});
test('1968 annual scope does not prolong C15 or copy original A7SS figures',()=>{
 assert.equal(c.attestations.length,5);assert.equal(periodStats(actual,Y,Y).continued,5);
 for(const id of ['1958-bsa-c15','1960-bmw-r27','1957-triumph-twentyone','1963-honda-cz100','1959-ducati-200elite','1948-bsa-bantam-d1'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const id of ['1967-kawasaki-a7ss','1960-bmw-r69s','1962-norton-650ss','1963-triumph-tiger90','4'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
 assert.equal(v('1967-kawasaki-a7ss').technical.displacement_cc,338);assert.equal(attestedVehicle(actual,v('1967-kawasaki-a7ss'),Y,Y).technical.displacement_cc,null);assert.equal(v('4').existence_verified,false);
});
test('1968 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1968 local photos retain licenses, variants and negative decisions',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 const reviews=await read('../data/photo-reviews.json');
assert.equal(v('1968-honda-cb250').media.photo.match,'approximate');assert.match(v('1968-honda-cb250').media.photo.reviewNote,/K3/);assert.match(v('1968-suzuki-t500').media.photo.reviewNote,/Scrambler/);const title='File:1967 Yamaha AS1-DX.JPG';assert.equal(reviews['1968-yamaha-hs1'].photos.find(p=>p.fileTitle===title).approved,false);assert.equal(reviews['1967-yamaha-as1d'].photos.find(p=>p.fileTitle===title).approved,true);
});
