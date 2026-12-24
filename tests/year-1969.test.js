import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1969} from '../scripts/add-1969.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1969;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-352-before-1969.json','../data/migrations/catalogue-356-before-1970.json','../data/verified-1969.json','../data/research-1969.json','../public/motos.json'].map(read));
test('1969 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,356);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1969(actual,c,b,photos).inventory,actual));
});
test('1969 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1968,1970]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1969(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1969(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1970;assert.throws(()=>integrate1969(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1969 differentiates H1, DS6, AT-1 and FS-1 and retains the T350 lead',()=>{
 assert.equal(periodStats(actual,Y,Y).documented,9);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,9);assert.equal(c.models.length,4);
 const h=v('1969-kawasaki-h1');assert.equal(h.technical.cylinders,3);assert.equal(h.technical.displacement_cc,null);assert.equal(h.technical.power_hp,null);assert.equal(h.technical.brakes,null);
 const d=v('1969-yamaha-ds6');assert.equal(d.technical.displacement_cc,246);assert.equal(d.technical.power_hp,30);assert.equal(d.technical.torque_nm,28.6);assert.equal(d.technical.gears,null);assert.ok(d.relationships.some(r=>r.target_id==='1967-yamaha-ds5e'));
 const a=v('1969-yamaha-at1');assert.equal(a.technical.displacement_cc,123);assert.equal(a.technical.gears,5);assert.equal(a.technical.power_hp,11.5);assert.deepEqual(a.specializations,['road','off_road']);assert.ok(a.relationships.some(r=>r.target_id==='1968-yamaha-dt1'));
 const f=v('1969-yamaha-fs1');assert.equal(f.technical.displacement_cc,49);assert.equal(f.technical.cylinders,1);assert.equal(f.technical.power_hp,6);assert.equal(f.technical.weight_kg,70);
 for(const m of c.models){assert.equal(v(m.id).dates.prototype_year.year,null);assert.equal(v(m.id).documented_construction.year,Y)}
 assert.equal(b.references.length,10);const pending=b.references.filter(r=>r.decision==='pending');assert.equal(pending.length,1);assert.equal(pending[0].assessment,'confirmed');assert.equal(pending[0].vehicle_id,null);assert.match(pending[0].note,/course/);assert.ok(!actual.vehicles.some(v=>v.id==='1969-suzuki-t350'));
});
test('1969 reuses CB750 and T500 while stopping Norton and Tiger at closed dates',()=>{
 assert.equal(c.attestations.length,5);assert.equal(periodStats(actual,Y,Y).continued,5);
 for(const id of ['1962-norton-650ss','1963-triumph-tiger90','1958-bsa-c15','1960-bmw-r27','1957-triumph-twentyone','1963-honda-cz100'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const id of ['2','4','1960-bmw-r69s','1967-kawasaki-a7ss','1968-suzuki-t500'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
 assert.equal(actual.vehicles.filter(v=>v.name.toLowerCase().includes('cb750')).length,1);assert.equal(v('2').existence_verified,false);assert.equal(v('2').review.status,'unreviewed');assert.equal(attestedVehicle(actual,v('2'),Y,Y).technical.power_hp,null);
 assert.equal(v('1968-suzuki-t500').technical.weight_kg,193);assert.equal(attestedVehicle(actual,v('1968-suzuki-t500'),Y,Y).technical.weight_kg,null);
});
test('1969 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1969 local photos preserve rights and exclude mismatched variants and a duplicate crop',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),5);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 const reviews=await read('../data/photo-reviews.json');assert.equal(v('1969-kawasaki-h1').media.gallery.length,0);assert.ok(reviews['1969-kawasaki-h1'].photos.some(p=>p.fileTitle==='File:Kawasaki 500 Mach III H1.jpg'&&!p.approved));
 const title='File:1968 Yamaha HS-1.JPG';assert.equal(reviews['1969-yamaha-fs1'].photos.find(p=>p.fileTitle===title).approved,false);assert.equal(reviews['1968-yamaha-hs1'].photos.find(p=>p.fileTitle===title).approved,true);
 const candidates=await read('../data/photo-candidates-1969.json');assert.ok(candidates.editorialDecisions.some(d=>d.modelId==='1969-suzuki-t350'&&!d.approved));
});
