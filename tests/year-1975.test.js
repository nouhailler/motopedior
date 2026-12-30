import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1975} from '../scripts/add-1975.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1975;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-374-before-1975.json','../data/migrations/catalogue-377-before-1976.json','../data/verified-1975.json','../data/research-1975.json','../public/motos.json'].map(read));
test('1975 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,377);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1975(actual,c,b,photos).inventory,actual));
});
test('1975 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1974,1976]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1975(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1975(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1976;assert.throws(()=>integrate1975(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1975 distinguishes GL1000 production and sales, rotors and engine prototypes',()=>{
 assert.equal(c.models.length,3);assert.equal(periodStats(actual,Y,Y).documented,4);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,4);
 const h=v('1975-honda-gl1000');assert.equal(h.technical.displacement_cc,999);assert.equal(h.technical.cylinders,4);assert.equal(h.technical.cooling,'Liquide');assert.match(h.technical.transmission,/Arbre/);assert.equal(h.technical.power_hp,null);assert.equal(h.dates.production_start_year.year,1974);assert.equal(h.dates.commercialization_year.year,1975);assert.equal(h.presentation_date.year,1974);assert.equal(h.dates.prototype_year.year,null);assert.equal(h.documented_construction.year,1975);
 const r=v('1975-suzuki-re5');assert.equal(r.technical.displacement_cc,497);assert.equal(r.technical.cylinders,null);assert.match(r.technical.engine_type,/monorotor/);assert.equal(r.technical.power_hp,62);assert.equal(r.technical.power_kw,45.6);assert.equal(r.technical.gears,5);assert.equal(r.technical.torque_nm,74.5);assert.equal(r.technical.weight_kg,230);assert.equal(r.dates.production_end_year.year,null);assert.ok(r.justifications.some(j=>/À SEC/.test(j.note)));
 const d=v('1975-ducati-900ss');assert.equal(d.technical.displacement_cc,864);assert.equal(d.technical.cylinders,2);assert.equal(d.technical.power_hp,null);assert.equal(d.technical.weight_kg,null);assert.equal(d.dates.prototype_year.year,null);assert.ok(d.relationships.some(r=>r.target_id==='1974-ducati-750ss'));assert.ok(d.justifications.some(j=>/prototype du moteur/.test(j.note)));
});
test('1975 reuses R90S and keeps TT500 and older pending leads intact',()=>{
 assert.equal(c.attestations.length,1);assert.equal(periodStats(actual,Y,Y).continued,1);assert.deepEqual(c.attestations.map(a=>a.vehicle_id),['1973-bmw-r90s']);assert.equal(attestedVehicle(actual,v('1973-bmw-r90s'),Y,Y).technical.displacement_cc,null);
 for(const id of ['1970-bmw-r75-5','1970-bmw-r60-5','4'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));assert.equal(b.references.length,5);const p=b.references.filter(r=>r.decision==='pending');assert.equal(p.length,1);assert.equal(p[0].name,'Yamaha TT500');assert.equal(p[0].assessment,'confirmed');assert.equal(p[0].vehicle_id,null);assert.ok(!v('1975-yamaha-tt500'));
 const previous=actual.research_batches.find(x=>x.id==='historical-1973-v1');assert.deepEqual(previous.references.filter(r=>r.decision==='pending').map(r=>r.name).sort(),['Yamaha RD250','Yamaha TX500']);
});
test('1975 seed preserves local edits and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,3);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1975 images retain individual rights and exclude misleading later configurations',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),5);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1975-honda-gl1000').media.photo.author,'Silosarg');assert.equal(v('1975-suzuki-re5').media.photo.author,'Gtregs75');assert.equal(v('1975-ducati-900ss').media.photo.license.name,'CC BY-SA 4.0');
 const reviews=await read('../data/photo-reviews.json');assert.ok(reviews['1975-suzuki-re5'].photos.some(p=>p.fileTitle.includes('type A')&&!p.approved));assert.ok(reviews['1975-ducati-900ss'].photos.some(p=>p.fileTitle.includes('NCR')&&!p.approved));const a=await read('../data/photo-candidates-1975.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,5);assert.ok(a.editorialDecisions.some(d=>d.modelId==='1975-yamaha-tt500'&&!d.approved));
});
