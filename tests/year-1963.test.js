import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1963} from '../scripts/add-1963.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-328-before-1963.json','../data/migrations/catalogue-332-before-1964.json','../data/verified-1963.json','../data/research-1963.json','../public/motos.json'].map(read));
test('1963 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,332);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1963(actual,c,b,photos).inventory,actual));
});
test('1963 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1962,1964]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1963(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1963(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1964;assert.throws(()=>integrate1963(before,input,b),/Attestation annuelle/);
});
test('1963 distinguishes pre-series construction, production and model years',()=>{
 const s=periodStats(actual,1963,1963);assert.equal(s.documented,14);assert.equal(s.continued,10);assert.equal(s.competition,0);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,10);assert.equal(filterHistoricalVehicles(actual,{year:1963}).length,14);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const z=v('1963-honda-cz100');assert.equal(z.historical_status,'pre_production');assert.equal(z.dates.production_start_year.year,1964);assert.equal(z.dates.commercialization_year.year,null);assert.equal(z.technical.displacement_cc,null);assert.ok(z.relationships.some(r=>r.type==='successor_of'&&r.target_id==='1961-honda-monkey-z100'));assert.match(z.justifications.find(j=>j.code==='scope_of_specifications').note,/1962/);
 const h=v('1963-honda-c200');assert.equal(h.presentation_date.year,1963);assert.equal(h.dates.commercialization_year.year,null);assert.equal(h.technical.displacement_cc,null);
 const y=v('1963-yamaha-yg1');assert.equal(y.technical.displacement_cc,75);assert.equal(y.technical.cylinders,1);assert.equal(y.technical.power_hp,6.5);assert.equal(y.technical.power_kw,4.8);assert.equal(y.technical.gears,null);
 const t=v('1963-triumph-tiger90');assert.equal(t.technical.displacement_cc,349);assert.equal(t.technical.cylinders,2);assert.equal(t.dates.production_start_year.year,1962);assert.equal(t.dates.production_end_year.year,1968);assert.equal(t.technical.power_hp,null);assert.ok(t.relationships.some(r=>r.type==='related_to'&&r.target_id==='1957-triumph-twentyone'));
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,1963);assert.equal(v(m.id).dates.prototype_year.year,null)}
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
});
test('1963 annual views preserve the Bonneville and do not extend expired ranges',()=>{
 const t=actual.vehicles.find(v=>v.id==='4');assert.equal(attestedVehicle(actual,t,1963,1963).technical.power_hp,null);assert.equal(t.existence_verified,false);
 assert.equal(actual.vehicles.filter(v=>v.name.toLowerCase().includes('bonneville')).length,1);
 for(const id of ['1956-norton-dominator99','1955-bmw-r50','1955-bmw-r69','1956-bmw-r26','1956-bmw-r60','1945-bsa-b31','1961-honda-rc162'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const id of ['1960-bmw-r27','1960-bmw-r69s','1962-norton-650ss','1957-triumph-twentyone','1956-nsu-supermax'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
});
test('1963 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1963 six local photographs retain licenses, later-version notes and rejected namesakes',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){const media=actual.vehicles.find(v=>v.id===row.id).media;assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author);assert.ok(p.originalUrl);assert.ok(p.thumbnailUrl);assert.match(p.sourcePage,/commons.wikimedia.org\/wiki\/File:/);assert.ok(p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const asset of Object.values(p.local))await access(new URL('../public'+asset,import.meta.url))}
 }
 const z=rows.find(r=>r.id==='1963-honda-cz100');assert.equal(z.photo.match,'approximate');assert.match(z.photo.reviewNote,/Mk2/);assert.equal(z.photo.license.name,'Public domain');
 const h=rows.find(r=>r.id==='1963-honda-c200');assert.equal(h.photo.match,'approximate');assert.match(h.photo.reviewNote,/1965/);
 const y=rows.find(r=>r.id==='1963-yamaha-yg1');assert.equal(y.photo.match,'exact');assert.equal(y.gallery.length,1);
 const t=rows.find(r=>r.id==='1963-triumph-tiger90');assert.equal(t.photo.match,'approximate');assert.match(t.photo.reviewNote,/clignotants/);
 const reviews=await read('../data/photo-reviews.json');assert.equal(reviews[t.id].photos.find(p=>p.fileTitle.includes('1937')).approved,false);assert.equal(reviews[z.id].photos.find(p=>p.fileTitle.includes('Z100 Neckarsulm')).approved,false);
});
