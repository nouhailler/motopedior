import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1971} from '../scripts/add-1971.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1971;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-360-before-1971.json','../data/migrations/catalogue-363-before-1972.json','../data/verified-1971.json','../data/research-1971.json','../public/motos.json'].map(read));
test('1971 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,363);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1971(actual,c,b,photos).inventory,actual));
});
test('1971 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1970,1972]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1971(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1971(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1972;assert.throws(()=>integrate1971(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1971 differentiates factory translations, cooling and prototype/series dates',()=>{
 assert.equal(periodStats(actual,Y,Y).documented,7);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,7);assert.equal(c.models.length,3);
 const h=v('1971-honda-cb500four');assert.equal(h.technical.cylinders,4);assert.equal(h.technical.displacement_cc,null);assert.equal(h.technical.power_hp,48);assert.equal(h.technical.weight_kg,184);assert.equal(h.dates.production_start_year.year,1971);assert.equal(h.dates.prototype_year.year,null);assert.ok(h.relationships.some(r=>r.target_id==='2'));
 const g=v('1971-suzuki-gt750');assert.equal(g.technical.displacement_cc,738);assert.equal(g.technical.cylinders,3);assert.equal(g.technical.cooling,'Liquide');assert.equal(g.technical.power_hp,67);assert.equal(g.technical.gears,5);assert.equal(g.technical.weight_kg,235);assert.ok(g.justifications.some(j=>/Wet/.test(j.note)));
 const d=v('1971-ducati-750gt');assert.equal(d.origin_country,'Italie');assert.equal(d.technical.displacement_cc,748);assert.equal(d.technical.power_hp,60);assert.equal(d.technical.weight_kg,185);assert.equal(d.dates.prototype_year.year,1970);assert.equal(d.dates.production_start_year.year,1971);assert.equal(d.documented_construction,undefined);const scoped=attestedVehicle(actual,d,Y,Y);assert.equal(scoped.documented_construction.year,1971);assert.equal(scoped.dates.prototype_year.year,null);assert.equal(scoped.technical.displacement_cc,null);assert.equal(scoped.technical.power_hp,null);assert.equal(scoped.technical.weight_kg,null);
 const fr=actual.sources.find(s=>s.url==='https://www.ducati.com/fr/fr/heritage/1962-1989/750-gt');assert.ok(d.dates.prototype_year.source_ids.includes(fr.id));
 for(const m of c.models)assert.equal(attestedVehicle(actual,v(m.id),Y,Y).documented_construction.year,Y);
});
test('1971 preserves annual families and retains HX90 outside the published catalogue',()=>{
 assert.equal(c.attestations.length,5);assert.equal(periodStats(actual,Y,Y).continued,5);assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1967-kawasaki-a7ss','1970-bmw-r60-5','1970-bmw-r75-5','1971-ducati-750gt','4']);
 for(const id of ['1970-bmw-r60-5','1970-bmw-r75-5']){assert.equal(v(id).documented_construction.year,1970);assert.equal(v(id).dates.production_start_year.year,1969);assert.equal(attestedVehicle(actual,v(id),Y,Y).technical.displacement_cc,null)}
 assert.equal(v('4').existence_verified,false);assert.equal(b.references.length,8);const pending=b.references.filter(r=>r.decision==='pending');assert.equal(pending.length,1);assert.equal(pending[0].assessment,'confirmed');assert.equal(pending[0].vehicle_id,null);assert.match(pending[0].name,/HX90/);assert.ok(!actual.vehicles.some(v=>v.id==='1971-yamaha-hx90'));
});
test('1971 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,3);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1971 local photos preserve rights, later model years and negative decisions',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 const reviews=await read('../data/photo-reviews.json');const h=v('1971-honda-cb500four').media;assert.equal(h.photo.license.name,'CC0');assert.equal(h.photo.match,'approximate');assert.match(h.photo.reviewNote,/K2/);assert.match(h.gallery[0].reviewNote,/Détail/);
 assert.equal(v('1971-suzuki-gt750').media.photo.match,'exact');assert.ok(reviews['1971-suzuki-gt750'].photos.some(p=>p.fileTitle==='File:Suzuki GT750.jpg'&&!p.approved));
 const d=v('1971-ducati-750gt').media;assert.equal(d.photo.match,'approximate');assert.match(d.photo.reviewNote,/1972/);assert.ok(reviews['1971-ducati-750gt'].photos.some(p=>p.fileTitle.includes('Round Engine')&&!p.approved));
 const a=await read('../data/photo-candidates-1971.json');assert.ok(a.editorialDecisions.some(d=>d.modelId==='1971-yamaha-hx90'&&!d.approved));
});
