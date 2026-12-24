import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1966} from '../scripts/add-1966.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-340-before-1966.json','../data/migrations/catalogue-344-before-1967.json','../data/verified-1966.json','../data/research-1966.json','../public/motos.json'].map(read));
test('1966 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,344);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1966(actual,c,b,photos).inventory,actual));
});
test('1966 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1965,1967]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1966(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1966(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1967;assert.throws(()=>integrate1966(before,input,b),/Attestation annuelle/);
});
test('1966 separates OHC Cub, Kawasaki announcements and the Big Bear variant',()=>{
 const s=periodStats(actual,1966,1966);assert.equal(s.documented,12);assert.equal(s.continued,9);assert.equal(s.variants,1);assert.equal(filterHistoricalVehicles(actual,{year:1966}).length,13);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,9);const v=id=>actual.vehicles.find(v=>v.id===id);
 const cub=v('1966-honda-c50');assert.equal(cub.technical.displacement_cc,49);assert.match(cub.technical.engine_type,/OHC/);assert.equal(cub.technical.power_hp,null);assert.equal(cub.dates.commercialization_year.year,1966);assert.ok(cub.relationships.some(r=>r.type==='related_to'&&r.target_id==='1958-honda-supercub-c100'));
 const w=v('1966-kawasaki-w1');assert.equal(w.technical.cylinders,2);assert.equal(w.technical.displacement_cc,null);assert.equal(w.dates.commercialization_year.year,1966);assert.match(w.description,/1965/);assert.equal(w.dates.production_start_year.year,null);
 const a=v('1966-kawasaki-a1');assert.equal(a.technical.displacement_cc,247);assert.equal(a.technical.gears,5);assert.equal(a.technical.cylinders,2);assert.equal(a.technical.weight_kg,null);assert.equal(a.technical.power_hp,null);assert.equal(a.historical_status,'production');assert.match(a.description,/prototype/);
 const y=v('1966-yamaha-yds3c');assert.equal(y.technical.power_hp,28.8);assert.equal(y.technical.power_kw,21.2);assert.equal(y.technical.displacement_cc,246);assert.deepEqual(y.specializations,['road','off_road']);assert.ok(y.relationships.some(r=>r.type==='variant_of'&&r.target_id==='1964-yamaha-yds3'));
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,1966);assert.equal(v(m.id).dates.prototype_year.year,null)}
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
});
test('1966 annual views preserve road specifications and stop D1 and Elite at their evidence bounds',()=>{
 const v=id=>actual.vehicles.find(v=>v.id===id);const road=v('1964-yamaha-yds3');assert.equal(road.technical.power_hp,24);assert.equal(attestedVehicle(actual,road,1966,1966).technical.power_hp,null);
 const z=v('1963-honda-cz100');assert.equal(z.historical_status,'pre_production');assert.equal(attestedVehicle(actual,z,1966,1966).historical_status,'production');assert.equal(z.documented_construction.year,1963);
 const t=v('4');assert.equal(attestedVehicle(actual,t,1966,1966).technical.power_hp,null);assert.equal(t.existence_verified,false);assert.equal(actual.vehicles.filter(v=>v.name.toLowerCase().includes('bonneville')).length,1);
 for(const id of ['1948-bsa-bantam-d1','1959-ducati-200elite','1950-bsa-a10-golden-flash','1956-nsu-supermax','1956-norton-dominator99','1955-bmw-r50','1956-bmw-r26'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const id of ['1958-bsa-c15','1960-bmw-r27','1960-bmw-r69s','1962-norton-650ss','1963-triumph-tiger90','1957-triumph-twentyone'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
});
test('1966 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1966 six local photos retain licensing and model-specific acceptance decisions',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){const media=actual.vehicles.find(v=>v.id===row.id).media;assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author);assert.ok(p.originalUrl);assert.ok(p.thumbnailUrl);assert.match(p.sourcePage,/commons.wikimedia.org\/wiki\/File:/);assert.ok(p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const asset of Object.values(p.local))await access(new URL('../public'+asset,import.meta.url))}
 }
 const cub=rows.find(r=>r.id==='1966-honda-c50');assert.equal(cub.photo.match,'approximate');assert.match(cub.photo.reviewNote,/néerlandais/);assert.equal(cub.photo.license.name,'CC BY-SA 3.0');
 const w=rows.find(r=>r.id==='1966-kawasaki-w1');assert.equal(w.photo.match,'exact');assert.match(w.photo.reviewNote,/2025/);assert.ok(w.photo.fileTitle.includes('2743'));assert.equal(w.gallery.length,1);
 const reviews=await read('../data/photo-reviews.json');const title='File:1966 Yamaha YDS-3C.JPG';assert.equal(reviews['1966-yamaha-yds3c'].photos.find(p=>p.fileTitle===title).approved,true);assert.equal(reviews['1964-yamaha-yds3'].photos.find(p=>p.fileTitle===title).approved,false);
 assert.equal(reviews['1966-kawasaki-w1'].photos.find(p=>p.fileTitle.includes('W175')).approved,false);
});
