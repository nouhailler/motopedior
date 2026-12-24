import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1967} from '../scripts/add-1967.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1967;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-344-before-1967.json','../data/migrations/catalogue-348-before-1968.json','../data/verified-1967.json','../data/research-1967.json','../public/motos.json'].map(read));
test('1967 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,348);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1967(actual,c,b,photos).inventory,actual));
});
test('1967 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1966,1968]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1967(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1967(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1968;assert.throws(()=>integrate1967(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1967 distinguishes Japan Z50M, DS5-E, AS1-D and A7SS versions',()=>{
 assert.equal(periodStats(actual,Y,Y).documented,9);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,9);
 const z=v('1967-honda-z50m');assert.equal(z.dates.commercialization_year.year,1967);assert.equal(z.technical.displacement_cc,null);assert.equal(z.technical.gears,3);assert.ok(z.relationships.some(r=>r.target_id==='1963-honda-cz100'));
 const d=v('1967-yamaha-ds5e');assert.equal(d.technical.displacement_cc,247);assert.equal(d.technical.power_hp,29.5);assert.equal(d.technical.starting,'Démarreur électrique');assert.equal(d.technical.gears,null);
 const a=v('1967-yamaha-as1d');assert.equal(a.technical.displacement_cc,124);assert.equal(a.technical.power_hp,15);assert.equal(a.technical.gears,5);
 const k=v('1967-kawasaki-a7ss');assert.equal(k.technical.displacement_cc,338);assert.equal(k.technical.power_hp,null);assert.equal(k.dates.production_end_year.year,1971);assert.deepEqual(k.specializations,['road','off_road']);
 for(const m of c.models){assert.equal(v(m.id).dates.prototype_year.year,null);assert.equal(v(m.id).documented_construction.year,Y)}
});
test('1967 annual proofs stop closed families and retain C15 G-series evidence',()=>{
 assert.equal(c.attestations.length,5);assert.equal(periodStats(actual,Y,Y).continued,5);
 for(const id of ['1960-bmw-r27','1957-triumph-twentyone','1963-honda-cz100','1959-ducati-200elite','1948-bsa-bantam-d1'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 for(const id of ['1958-bsa-c15','1960-bmw-r69s','1962-norton-650ss','1963-triumph-tiger90','4'])assert.ok(c.attestations.some(a=>a.vehicle_id===id));
 assert.equal(v('4').existence_verified,false);assert.equal(attestedVehicle(actual,v('4'),Y,Y).technical.power_hp,null);
});
test('1967 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1967 local photos retain licenses, variants and negative decisions',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 const reviews=await read('../data/photo-reviews.json');
assert.equal(v('1967-yamaha-as1d').media.photo.match,'approximate');assert.equal(v('1967-kawasaki-a7ss').media.photo.match,'approximate');assert.equal(v('1967-honda-z50m').media.photo.license.name,'Public domain');assert.ok(reviews['1967-kawasaki-a7ss'].photos.some(p=>p.fileTitle.includes('A7RS')&&!p.approved));
});
