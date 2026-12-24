import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1965} from '../scripts/add-1965.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-336-before-1965.json','../data/migrations/catalogue-340-before-1966.json','../data/verified-1965.json','../data/research-1965.json','../public/motos.json'].map(read));
test('1965 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,340);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1965(actual,c,b,photos).inventory,actual));
});
test('1965 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1964,1966]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1965(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1965(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1966;assert.throws(()=>integrate1965(before,input,b),/Attestation annuelle/);
});
test('1965 separates first-series CB450, YM1, Japanese T20 and British Continental GT',()=>{
 const s=periodStats(actual,1965,1965);assert.equal(s.documented,14);assert.equal(s.continued,10);assert.equal(filterHistoricalVehicles(actual,{year:1965}).length,14);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,10);const v=id=>actual.vehicles.find(v=>v.id===id);
 const h=v('1965-honda-cb450');assert.equal(h.technical.cylinders,2);assert.equal(h.technical.power_hp,43);assert.equal(h.technical.displacement_cc,null);assert.equal(h.dates.commercialization_year.year,1965);
 const y=v('1965-yamaha-ym1');assert.equal(y.technical.displacement_cc,305);assert.equal(y.technical.gears,5);assert.equal(y.technical.power_hp,27);assert.equal(y.technical.power_kw,19.9);
 const s20=v('1965-suzuki-t20');assert.equal(s20.technical.displacement_cc,247);assert.equal(s20.technical.gears,6);assert.equal(s20.technical.power_hp,25);assert.equal(s20.technical.power_kw,18.4);assert.notEqual(s20.manufacturer_id,v('1954-triumph-tiger-cub').manufacturer_id);
 const re=v('1965-royalenfield-continentalgt');assert.equal(re.origin_country,'Royaume-Uni');assert.match(re.historical_manufacturer,/Redditch/);assert.equal(re.technical.displacement_cc,null);assert.equal(re.dates.commercialization_year.year,null);assert.match(re.justifications.find(j=>j.code==='scope_of_specifications').note,/1964/);
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,1965);assert.equal(v(m.id).dates.prototype_year.year,null)}
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
});
test('1965 annual production views preserve raw data and stop closed ranges',()=>{
 const z=actual.vehicles.find(v=>v.id==='1963-honda-cz100');assert.equal(z.historical_status,'pre_production');assert.equal(attestedVehicle(actual,z,1965,1965).historical_status,'production');assert.equal(z.documented_construction.year,1963);
 const t=actual.vehicles.find(v=>v.id==='4');assert.equal(attestedVehicle(actual,t,1965,1965).technical.power_hp,null);assert.equal(t.existence_verified,false);assert.equal(actual.vehicles.filter(v=>v.name.toLowerCase().includes('bonneville')).length,1);
 for(const id of ['1950-bsa-a10-golden-flash','1956-nsu-supermax','1956-norton-dominator99','1955-bmw-r50','1956-bmw-r26','1945-bsa-b31'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const id of ['1959-ducati-200elite','1960-bmw-r27','1960-bmw-r69s','1962-norton-650ss','1963-triumph-tiger90','1957-triumph-twentyone'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
});
test('1965 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1965 four licensed local photos distinguish museums, accessories and modern generations',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),4);
 for(const row of rows){const media=actual.vehicles.find(v=>v.id===row.id).media;assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author);assert.ok(p.originalUrl);assert.ok(p.thumbnailUrl);assert.match(p.sourcePage,/commons.wikimedia.org\/wiki\/File:/);assert.ok(p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const asset of Object.values(p.local))await access(new URL('../public'+asset,import.meta.url))}
 }
 for(const id of ['1965-honda-cb450','1965-yamaha-ym1','1965-suzuki-t20'])assert.equal(rows.find(r=>r.id===id).photo.match,'exact');
 const re=rows.find(r=>r.id==='1965-royalenfield-continentalgt');assert.equal(re.photo.match,'approximate');assert.match(re.photo.reviewNote,/1966/);assert.match(re.photo.reviewNote,/carénage/);
 const reviews=await read('../data/photo-reviews.json');assert.equal(reviews[re.id].photos.find(p=>p.fileTitle.includes('pic1')).approved,false);assert.equal(reviews['1965-honda-cb450'].photos.find(p=>p.fileTitle.includes('Bonhams')).approved,false);
});
