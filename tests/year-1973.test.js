import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1973} from '../scripts/add-1973.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1973;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-367-before-1973.json','../data/migrations/catalogue-370-before-1974.json','../data/verified-1973.json','../data/research-1973.json','../public/motos.json'].map(read));
test('1973 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,370);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1973(actual,c,b,photos).inventory,actual));
});
test('1973 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1972,1974]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1973(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1973(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1974;assert.throws(()=>integrate1973(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1973 preserves Japanese 1972 sales, model years and source-specific specifications',()=>{
 assert.equal(c.models.length,3);assert.equal(periodStats(actual,Y,Y).documented,6);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,6);
 const r=v('1973-bmw-r90s');assert.equal(r.technical.displacement_cc,898);assert.equal(r.technical.power_hp,67);assert.equal(r.technical.power_kw,49.3);assert.equal(r.technical.weight_kg,null);assert.equal(r.dates.production_start_year.year,1973);assert.equal(r.dates.production_end_year.year,1976);assert.equal(r.presentation_date.year,1973);assert.ok(!Object.hasOwn(r.dates,'presentation_year'));
 const y=v('1973-yamaha-rd350');assert.equal(y.technical.displacement_cc,347);assert.equal(y.technical.cylinders,2);assert.equal(y.technical.cooling,'Air');assert.equal(y.technical.power_hp,null);assert.equal(y.technical.gears,null);assert.equal(y.technical.weight_kg,null);
 const h=v('1973-honda-cr250m');assert.equal(h.dates.commercialization_year.year,1972);assert.equal(h.documented_construction.year,1973);assert.equal(h.dates.prototype_year.year,null);assert.equal(h.technical.cylinders,1);assert.equal(h.technical.power_hp,null);assert.equal(h.technical.weight_kg,null);assert.deepEqual(h.specializations,['off_road','competition']);assert.ok(h.justifications.some(j=>/26 septembre 1972/.test(j.note)));
});
test('1973 reuses BMW and Bonneville and keeps RD250/TX500 pending',()=>{
 assert.equal(c.attestations.length,3);assert.equal(periodStats(actual,Y,Y).continued,3);assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1970-bmw-r60-5','1970-bmw-r75-5','4']);
 for(const id of ['4','1970-bmw-r60-5','1970-bmw-r75-5'])assert.equal(attestedVehicle(actual,v(id),Y,Y).technical.displacement_cc,null);
 assert.equal(b.references.length,8);const p=b.references.filter(r=>r.decision==='pending');assert.deepEqual(p.map(r=>r.name).sort(),['Yamaha RD250','Yamaha TX500']);assert.ok(p.every(r=>r.assessment==='confirmed'&&r.vehicle_id===null));assert.ok(!actual.vehicles.some(v=>['1973-yamaha-rd250','1973-yamaha-tx500'].includes(v.id)));assert.equal(v('4').existence_verified,false);
});
test('1973 seed preserves local edits and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,3);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1973 cached previews preserve licensing, resolution, later livery and model rejections',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),5);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(p.downloadUrl,p.thumbnailUrl);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 const r=v('1973-bmw-r90s').media.photo;assert.equal(r.match,'approximate');assert.equal(r.license.name,'CC BY-SA 2.0 DE');assert.match(r.reviewNote,/1975/);assert.match(v('1973-yamaha-rd350').media.gallery[0].reviewNote,/Détail/);
 const reviews=await read('../data/photo-reviews.json');assert.ok(reviews['1973-honda-cr250m'].photos.some(p=>p.fileTitle.includes('1996')&&!p.approved));const a=await read('../data/photo-candidates-1973.json');assert.match(a.publicationMode,/no network refresh/);assert.equal(a.editorialDecisions.filter(d=>d.approved).length,5);assert.ok(a.editorialDecisions.some(d=>d.fileTitle==='File:Yamaha RD250.jpg'&&!d.approved));
});
