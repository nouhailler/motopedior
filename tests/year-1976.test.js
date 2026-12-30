import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1976} from '../scripts/add-1976.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1976;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-377-before-1976.json','../data/migrations/catalogue-381-before-1977.json','../data/verified-1976.json','../data/research-1976.json','../public/motos.json'].map(read));
test('1976 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,381);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1976(actual,c,b,photos).inventory,actual));
});
test('1976 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1975,1977]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1976(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1976(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1977;assert.throws(()=>integrate1976(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1976 scopes initial GS and GX specs and separates R100RS presentation from prototypes',()=>{
 assert.equal(c.models.length,4);assert.equal(periodStats(actual,Y,Y).documented,5);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,5);
 const x=v('1976-yamaha-xt500');assert.equal(x.technical.displacement_cc,499);assert.equal(x.technical.cylinders,1);assert.equal(x.technical.power_hp,30);assert.equal(x.technical.weight_kg,139);assert.equal(x.dates.commercialization_year.year,1976);assert.equal(x.dates.prototype_year.year,null);assert.ok(x.justifications.some(j=>/sans qualification/.test(j.note)));
 const s=v('1976-suzuki-gs750');assert.equal(s.technical.displacement_cc,748);assert.equal(s.technical.cylinders,4);assert.equal(s.technical.gears,5);assert.equal(s.technical.power_hp,68);assert.equal(s.technical.power_kw,50);assert.equal(s.technical.weight_kg,221);assert.ok(s.justifications.some(j=>/À SEC/.test(j.note)));assert.ok(s.justifications.some(j=>/1978/.test(j.note)));
 const r=v('1976-bmw-r100rs');assert.equal(r.technical.displacement_cc,980);assert.equal(r.technical.power_hp,70);assert.equal(r.technical.power_kw,51);assert.equal(r.technical.weight_kg,null);assert.equal(r.presentation_date.year,1976);assert.equal(r.dates.production_start_year.year,1976);assert.equal(r.dates.production_end_year.year,1984);assert.equal(r.dates.prototype_year.year,null);
 const g=v('1976-yamaha-gx750');assert.equal(g.technical.displacement_cc,747);assert.equal(g.technical.cylinders,3);assert.equal(g.technical.power_hp,60);assert.equal(g.technical.power_kw,44.1);assert.equal(g.technical.weight_kg,229);assert.match(g.technical.transmission,/Arbre/);assert.ok(c.models.find(m=>m.id===g.id).aliases.includes('XS750'));assert.equal(c.sources['gx-xs-name'].reliability,'C');
});
test('1976 reuses R90S through its last documented year and preserves pending leads',()=>{
 assert.equal(c.attestations.length,1);assert.equal(periodStats(actual,Y,Y).continued,1);assert.deepEqual(c.attestations.map(a=>a.vehicle_id),['1973-bmw-r90s']);assert.equal(attestedVehicle(actual,v('1973-bmw-r90s'),Y,Y).technical.displacement_cc,null);assert.equal(v('1973-bmw-r90s').dates.production_end_year.year,1976);
 for(const id of ['1970-bmw-r75-5','1970-bmw-r60-5','4'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));assert.equal(b.references.length,5);assert.ok(b.references.every(r=>r.decision!=='pending'));assert.ok(!v('1975-yamaha-tt500'));
 assert.deepEqual(actual.research_batches.find(x=>x.id==='historical-1975-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Yamaha TT500']);
 for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);
});
test('1976 seed preserves local edits and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1976 images retain individual rights and qualify other versions and years',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1976-yamaha-xt500').media.photo.match,'exact');assert.equal(v('1976-suzuki-gs750').media.photo.license.name,'Public domain');assert.match(v('1976-bmw-r100rs').media.photo.reviewNote,/1977/);assert.equal(v('1976-yamaha-gx750').media.photo.match,'approximate');assert.equal(v('1976-yamaha-gx750').media.gallery[0].license.name,'CC0');assert.match(v('1976-yamaha-gx750').media.gallery[0].reviewNote,/GAUCHE/);
 const reviews=await read('../data/photo-reviews.json');assert.ok(reviews['1976-suzuki-gs750'].photos.some(p=>p.fileTitle.includes('IMG 20141123')&&!p.approved));const a=await read('../data/photo-candidates-1976.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);
});
