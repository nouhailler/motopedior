import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1974} from '../scripts/add-1974.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1974;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-370-before-1974.json','../data/migrations/catalogue-374-before-1975.json','../data/verified-1974.json','../data/research-1974.json','../public/motos.json'].map(read));
test('1974 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,374);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1974(actual,c,b,photos).inventory,actual));
});
test('1974 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1973,1975]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1974(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1974(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1975;assert.throws(()=>integrate1974(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1974 preserves launch dates and correctly scopes model and factory specifications',()=>{
 assert.equal(c.models.length,4);assert.equal(periodStats(actual,Y,Y).documented,5);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,5);
 const h=v('1974-honda-cb400four');assert.equal(h.technical.displacement_cc,408);assert.equal(h.technical.cylinders,4);assert.equal(h.technical.power_hp,37);assert.equal(h.technical.gears,6);assert.equal(h.technical.weight_kg,185);assert.equal(h.dates.commercialization_year.year,1974);assert.ok(h.relationships.some(r=>r.target_id==='1972-honda-cb350four'));
 const d=v('1974-ducati-750ss');assert.equal(d.historical_status,'limited_production');assert.equal(d.technical.displacement_cc,748);assert.equal(d.technical.power_hp,72);assert.equal(d.technical.weight_kg,187);assert.equal(d.presentation_date.year,1973);assert.equal(d.documented_construction.year,1974);assert.equal(d.dates.prototype_year.year,null);
 const fr=actual.sources.find(s=>s.url==='https://www.ducati.com/fr/fr/heritage/1962-1989/750-super-sport-desmo');assert.ok(d.presentation_date.source_ids.includes(fr.id));assert.ok(d.evidence.find(e=>e.field_path==='presentation_date').source_ids.includes(fr.id));assert.ok(fr.confirmed_fields.includes(d.id+':presentation_date'));
 const t=v('1974-yamaha-tz750');assert.equal(t.technical.displacement_cc,694);assert.equal(t.technical.cylinders,4);assert.equal(t.technical.cooling,'Liquide');assert.equal(t.technical.gears,6);assert.equal(t.technical.power_hp,90);assert.equal(t.technical.power_kw,66.2);assert.deepEqual(t.specializations,['competition']);assert.equal(t.technical.weight_kg,null);
 const k=v('1974-kawasaki-z400');assert.equal(k.technical.displacement_cc,398);assert.equal(k.technical.cylinders,2);assert.equal(k.technical.power_hp,null);assert.equal(k.technical.gears,null);assert.equal(k.technical.weight_kg,null);assert.equal(k.origin_country,'Japon');assert.equal(k.dates.production_start_year.year,null);
});
test('1974 stops the /5 and T120 carryovers and preserves deferred leads',()=>{
 assert.equal(c.attestations.length,1);assert.equal(periodStats(actual,Y,Y).continued,1);assert.deepEqual(c.attestations.map(a=>a.vehicle_id),['1973-bmw-r90s']);assert.equal(attestedVehicle(actual,v('1973-bmw-r90s'),Y,Y).technical.displacement_cc,null);assert.equal(v('1973-bmw-r90s').documented_construction.year,1973);
 for(const id of ['1970-bmw-r75-5','1970-bmw-r60-5','4'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));assert.equal(v('4').existence_verified,false);assert.equal(b.references.length,6);const stop=b.references.find(r=>r.vehicle_id==='4');assert.match(stop.note,/Pas de report annuel 1974/);
 const previous=actual.research_batches.find(x=>x.id==='historical-1973-v1');assert.deepEqual(previous.references.filter(r=>r.decision==='pending').map(r=>r.name).sort(),['Yamaha RD250','Yamaha TX500']);
});
test('1974 seed preserves local edits and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1974 images preserve declared public domain, gallery scope and unsuitable version rejections',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 const p=v('1974-kawasaki-z400').media.photo;assert.equal(p.author,'Zshutterbug');assert.equal(p.license.name,'Public domain');assert.equal(p.match,'exact');assert.match(p.reviewNote,/domaine public déclaré/);
 assert.match(v('1974-ducati-750ss').media.gallery[0].reviewNote,/Détail/);assert.equal(v('1974-yamaha-tz750').media.photo.match,'exact');const reviews=await read('../data/photo-reviews.json');assert.ok(reviews['1974-yamaha-tz750'].photos.some(p=>p.fileTitle==='File:1974 Yamaha TZ750.JPG'&&!p.approved));assert.ok(reviews['1974-kawasaki-z400'].photos.some(p=>p.fileTitle==='File:Kawasaki Z400J.jpg'&&!p.approved));
 const a=await read('../data/photo-candidates-1974.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);
});
