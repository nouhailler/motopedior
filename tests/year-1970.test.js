import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1970} from '../scripts/add-1970.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1970;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-356-before-1970.json','../data/migrations/catalogue-360-before-1971.json','../data/verified-1970.json','../data/research-1970.json','../public/motos.json'].map(read));
test('1970 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,360);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1970(actual,c,b,photos).inventory,actual));
});
test('1970 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1969,1971]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1970(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1970(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1971;assert.throws(()=>integrate1970(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1970 preserves BMW launch dates and separates Yamaha first-series specifications',()=>{
 assert.equal(periodStats(actual,Y,Y).documented,6);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,6);assert.equal(c.models.length,4);
 const x=v('1970-yamaha-xs1');assert.equal(x.technical.displacement_cc,653);assert.equal(x.technical.cylinders,2);assert.equal(x.technical.power_hp,53);assert.equal(x.technical.power_kw,39);assert.equal(x.technical.starting,null);assert.equal(x.technical.brakes,null);
 const t=v('1970-yamaha-rt1');assert.equal(t.technical.displacement_cc,351);assert.equal(t.technical.cylinders,1);assert.equal(t.technical.power_hp,30);assert.equal(t.technical.torque_nm,35.3);assert.deepEqual(t.specializations,['road','off_road']);assert.ok(t.relationships.some(r=>r.target_id==='1968-yamaha-dt1'));
 const r=v('1970-bmw-r75-5');assert.equal(r.technical.displacement_cc,745);assert.equal(r.technical.power_kw,37);assert.equal(r.technical.power_hp,null);
 const s=v('1970-bmw-r60-5');assert.equal(s.technical.displacement_cc,599);assert.equal(s.technical.power_hp,null);assert.equal(s.technical.power_kw,null);assert.ok(s.justifications.some(j=>j.code==='scope_of_specifications'&&/42/.test(j.note)));assert.ok(s.relationships.some(r=>r.target_id==='1956-bmw-r60'));
 for(const id of ['1970-bmw-r75-5','1970-bmw-r60-5']){assert.equal(v(id).dates.production_start_year.year,1969);assert.equal(v(id).dates.production_end_year.year,1973);assert.equal(v(id).dates.commercialization_year.year,null)}
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,Y);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1970 stops R69S at its evidence boundary and retains the DX250 lead',()=>{
 assert.equal(c.attestations.length,2);assert.equal(periodStats(actual,Y,Y).continued,2);assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1967-kawasaki-a7ss','4']);
 assert.ok(!c.attestations.some(a=>a.vehicle_id==='1960-bmw-r69s'));assert.equal(v('4').existence_verified,false);assert.equal(attestedVehicle(actual,v('4'),Y,Y).technical.power_hp,null);
 assert.equal(b.references.length,7);const pending=b.references.filter(r=>r.decision==='pending');assert.equal(pending.length,1);assert.equal(pending[0].assessment,'confirmed');assert.equal(pending[0].vehicle_id,null);assert.match(pending[0].name,/DX250/);assert.ok(!actual.vehicles.some(v=>v.id==='1970-yamaha-dx250'));
 assert.ok(actual.research_batches.find(x=>x.id==='historical-1969-v1').references.some(r=>r.name==='Suzuki T350'&&r.decision==='pending'));
});
test('1970 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1970 local photos preserve licensing, detail views and generation-specific rejections',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 const reviews=await read('../data/photo-reviews.json');const bmw=v('1970-bmw-r75-5').media;assert.equal(bmw.photo.fileTitle,'File:BMW R75 type 5 (02).jpg');assert.equal(bmw.photo.match,'approximate');assert.equal(bmw.gallery[0].fileTitle,'File:BMW Motorrad.jpg');assert.equal(bmw.gallery[0].license.name,'Public domain');assert.match(bmw.gallery[0].reviewNote,/Détail/);
 assert.equal(v('1970-bmw-r60-5').media.photo.match,'approximate');assert.ok(reviews['1970-yamaha-xs1'].photos.some(p=>p.fileTitle.includes('Special')&&!p.approved));
 const title='File:1968 Yamaha DT-1.JPG';assert.equal(reviews['1970-yamaha-rt1'].photos.find(p=>p.fileTitle===title).approved,false);assert.equal(reviews['1968-yamaha-dt1'].photos.find(p=>p.fileTitle===title).approved,true);
});
