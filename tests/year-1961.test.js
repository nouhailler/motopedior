import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1961} from '../scripts/add-1961.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-320-before-1961.json','../data/migrations/catalogue-324-before-1962.json','../data/verified-1961.json','../data/research-1961.json','../public/motos.json'].map(read));
test('1961 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,324);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1961(actual,c,b,photos).inventory,actual));
});
test('1961 rejects wrong dates and unsuitable sources',()=>{
 for(const year of [null,1960,1962]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1961(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1961(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1962;assert.throws(()=>integrate1961(before,input,b),/Attestation annuelle/);
});
test('1961 separates the US launch, park machines, racers and the Golden Arrow variant',()=>{
 const s=periodStats(actual,1961,1961);assert.equal(s.documented,15);assert.equal(s.continued,12);assert.equal(s.competition,1);assert.equal(s.limitedProduction,2);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,12);assert.equal(filterHistoricalVehicles(actual,{year:1961}).length,16);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const z=v('1961-honda-monkey-z100');assert.equal(z.technical.displacement_cc,null);assert.equal(z.technical.gears,3);assert.equal(z.dates.commercialization_year.year,null);assert.equal(z.historical_status,'limited_production');
 const cb=v('1961-honda-cb77');assert.equal(cb.technical.displacement_cc,305);assert.equal(cb.dates.commercialization_year.year,1961);assert.equal(cb.dates.production_start_year.year,null);assert.match(cb.description,/1960/);assert.equal(cb.technical.power_hp,null);
 const rc=v('1961-honda-rc162');assert.equal(rc.technical.cylinders,4);assert.equal(rc.technical.displacement_cc,249);assert.deepEqual(rc.specializations,['competition']);assert.equal(rc.dates.commercialization_year.year,null);
 const ss=v('1961-ariel-supersports');assert.equal(ss.technical.gears,4);assert.equal(ss.technical.displacement_cc,247);assert.equal(ss.technical.power_hp,null);assert.ok(ss.relationships.some(r=>r.type==='variant_of'&&r.target_id==='1960-ariel-arrow'));
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,1961);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1961 annual views preserve configurations and do not extend retired models',()=>{
 const t=actual.vehicles.find(v=>v.id==='4');assert.equal(attestedVehicle(actual,t,1961,1961).technical.power_hp,null);assert.equal(t.existence_verified,false);
 for(const id of ['1955-bmw-r50','1955-bmw-r69','1956-bmw-r26','1956-bmw-r60','1945-bsa-b31'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1960-bmw-r27'));assert.ok(c.attestations.some(a=>a.vehicle_id==='1960-bmw-r69s'));
 assert.equal(actual.vehicles.filter(v=>v.name.toLowerCase().includes('bonneville')).length,1);
});
test('1961 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1961 eight local photos retain rights and restoration/millesime notes',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),8);
 for(const row of rows){const media=actual.vehicles.find(v=>v.id===row.id).media;assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author);assert.ok(p.originalUrl);assert.ok(p.thumbnailUrl);assert.match(p.sourcePage,/commons.wikimedia.org\/wiki\/File:/);assert.ok(p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const asset of Object.values(p.local))await access(new URL('../public'+asset,import.meta.url))}
 }
 const z=rows.find(r=>r.id==='1961-honda-monkey-z100');assert.equal(z.photo.match,'approximate');assert.match(z.photo.reviewNote,/CZ100/);
 const reviews=await read('../data/photo-reviews.json');assert.equal(reviews[z.id].photos.find(p=>p.fileTitle==='File:Honda Monkey Z100 1961 in Honda Collection Hall.jpg').approved,false);
 assert.equal(rows.find(r=>r.id==='1961-honda-cb77').gallery[0].match,'approximate');
});
