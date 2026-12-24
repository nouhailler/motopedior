import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1964} from '../scripts/add-1964.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-332-before-1964.json','../data/migrations/catalogue-336-before-1965.json','../data/verified-1964.json','../data/research-1964.json','../public/motos.json'].map(read));
test('1964 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,336);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1964(actual,c,b,photos).inventory,actual));
});
test('1964 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1963,1965]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1964(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1964(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1965;assert.throws(()=>integrate1964(before,input,b),/Attestation annuelle/);
});
test('1964 separates market variants, Autolube generations and the Lightning Rocket',()=>{
 const s=periodStats(actual,1964,1964);assert.equal(s.documented,14);assert.equal(s.continued,10);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,10);assert.equal(filterHistoricalVehicles(actual,{year:1964}).length,14);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const h=v('1964-honda-cs90');assert.equal(h.technical.displacement_cc,null);assert.equal(h.technical.power_hp,null);assert.equal(h.dates.commercialization_year.year,1964);assert.match(h.justifications.find(j=>j.code==='scope_of_specifications').note,/CB90/);
 const ya=v('1964-yamaha-ya6');assert.equal(ya.technical.displacement_cc,125);assert.equal(ya.technical.cylinders,1);assert.equal(ya.technical.power_hp,11);assert.equal(ya.technical.power_kw,8.1);assert.equal(ya.technical.gears,null);
 const yd=v('1964-yamaha-yds3');assert.equal(yd.technical.displacement_cc,246);assert.equal(yd.technical.cylinders,2);assert.equal(yd.technical.power_hp,24);assert.equal(yd.technical.power_kw,17.6);assert.ok(yd.relationships.some(r=>r.type==='successor_of'&&r.target_id==='1962-yamaha-yds2'));assert.match(yd.justifications.find(j=>j.code==='scope_of_specifications').note,/six mois/);
 const bsa=v('1964-bsa-lightningrocket');assert.equal(bsa.technical.displacement_cc,null);assert.equal(bsa.technical.power_hp,null);assert.equal(bsa.dates.production_start_year.year,null);
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,1964);assert.equal(v(m.id).dates.prototype_year.year,null)}
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
});
test('1964 scopes CZ100 production and preserves the Bonneville while retired families stop',()=>{
 const z=actual.vehicles.find(v=>v.id==='1963-honda-cz100');assert.equal(z.historical_status,'pre_production');assert.equal(z.documented_construction.year,1963);assert.equal(attestedVehicle(actual,z,1964,1964).historical_status,'production');assert.equal(attestedVehicle(actual,z,1964,1964).documented_construction.year,1964);assert.equal(actual.vehicles.filter(v=>v.aliases.includes('CZ100')).length,1);
 const t=actual.vehicles.find(v=>v.id==='4');assert.equal(attestedVehicle(actual,t,1964,1964).technical.power_hp,null);assert.equal(t.existence_verified,false);assert.equal(actual.vehicles.filter(v=>v.name.toLowerCase().includes('bonneville')).length,1);
 for(const id of ['1950-bsa-a10-golden-flash','1956-nsu-supermax','1956-norton-dominator99','1955-bmw-r50','1956-bmw-r26','1945-bsa-b31'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const id of ['1960-bmw-r27','1960-bmw-r69s','1962-norton-650ss','1963-triumph-tiger90','1957-triumph-twentyone'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
});
test('1964 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1964 six licensed local photos retain millesime and market notes, rejecting scramblers',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){const media=actual.vehicles.find(v=>v.id===row.id).media;assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author);assert.ok(p.originalUrl);assert.ok(p.thumbnailUrl);assert.match(p.sourcePage,/commons.wikimedia.org\/wiki\/File:/);assert.ok(p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const asset of Object.values(p.local))await access(new URL('../public'+asset,import.meta.url))}
 }
 const h=rows.find(r=>r.id==='1964-honda-cs90');assert.equal(h.photo.match,'approximate');assert.match(h.photo.reviewNote,/1965/);assert.match(h.photo.reviewNote,/marché/);
 const ya=rows.find(r=>r.id==='1964-yamaha-ya6');assert.equal(ya.photo.match,'approximate');assert.match(ya.photo.reviewNote,/1965/);
 const yd=rows.find(r=>r.id==='1964-yamaha-yds3');assert.equal(yd.photo.match,'approximate');assert.match(yd.photo.reviewNote,/1966/);
 const bsa=rows.find(r=>r.id==='1964-bsa-lightningrocket');assert.equal(bsa.photo.match,'exact');assert.equal(bsa.gallery.length,1);
 const reviews=await read('../data/photo-reviews.json');assert.equal(reviews[yd.id].photos.find(p=>p.fileTitle.includes('YDS-3C')).approved,false);assert.equal(reviews[h.id].photos.find(p=>p.fileTitle.includes('1960')).approved,false);
});
