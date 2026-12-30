import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1978} from '../scripts/add-1978.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1978;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-385-before-1978.json','../data/migrations/catalogue-389-before-1979.json','../data/verified-1978.json','../data/research-1978.json','../public/motos.json'].map(read));
test('1978 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,389);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1978(actual,c,b,photos).inventory,actual));
});
test('1978 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1977,1979]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1978(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1978(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1979;assert.throws(()=>integrate1978(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1978 separates sixes, singles, GSX and turbo variants and keeps source units',()=>{
 assert.equal(c.models.length,4);assert.equal(periodStats(actual,Y,Y).documented,8);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,8);
 const h=v('1978-honda-cbx');assert.equal(h.technical.displacement_cc,1047);assert.equal(h.technical.cylinders,6);assert.equal(h.technical.power_hp,105);assert.equal(h.technical.power_kw,null);assert.equal(h.technical.weight_kg,null);assert.equal(h.technical.gears,null);assert.equal(h.dates.production_start_year.year,1978);assert.equal(h.dates.production_end_year.year,1982);assert.equal(h.dates.commercialization_year.year,1978);assert.equal(h.dates.prototype_year.year,null);assert.ok(h.justifications.some(j=>/1979/.test(j.note)));assert.ok(h.justifications.some(j=>/105 bhp/.test(j.note)));
 const r=v('1978-yamaha-sr500');assert.equal(r.technical.displacement_cc,499);assert.equal(r.technical.cylinders,1);assert.equal(r.technical.power_hp,32);assert.equal(r.technical.power_kw,23.5);assert.equal(r.technical.torque_nm,36.3);assert.equal(r.technical.weight_kg,158);assert.ok(r.justifications.some(j=>/sans qualification/.test(j.note)));
 const s=v('1978-suzuki-gs1000');assert.equal(s.technical.displacement_cc,997);assert.equal(s.technical.cylinders,4);assert.equal(s.technical.gears,5);assert.equal(s.technical.power_hp,87);assert.equal(s.technical.power_kw,64);assert.equal(s.technical.torque_nm,83.4);assert.equal(s.technical.weight_kg,234);assert.ok(s.justifications.some(j=>/À SEC/.test(j.note)));assert.ok(s.justifications.some(j=>/GSX1100E/.test(j.note)));
 const z=v('1978-kawasaki-z1r');assert.equal(z.technical.displacement_cc,1015);assert.equal(z.technical.cylinders,4);assert.equal(z.technical.gears,5);assert.equal(z.technical.power_hp,90);assert.equal(z.technical.power_kw,null);assert.equal(z.technical.torque_nm,null);assert.equal(z.technical.weight_kg,null);assert.match(z.technical.transmission,/Chaîne/);assert.ok(z.justifications.some(j=>/872:1/.test(j.note)));assert.equal(z.dates.prototype_year.year,null);
});
test('1978 reuses GS evolutions, R100RS and Z650 without inventing other continuities',()=>{
 assert.equal(c.attestations.length,4);assert.equal(periodStats(actual,Y,Y).continued,4);assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1976-bmw-r100rs','1976-suzuki-gs750','1977-kawasaki-z650','1977-suzuki-gs550']);
 for(const id of ['1973-bmw-r90s','1976-yamaha-gx750','1970-bmw-r75-5','1970-bmw-r60-5','4'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 const g=v('1976-suzuki-gs750');assert.equal(g.technical.power_hp,68);assert.equal(g.technical.displacement_cc,748);const a=c.attestations.find(a=>a.vehicle_id===g.id);assert.match(a.note,/juillet 1978/);assert.ok(!Object.hasOwn(a,'technical'));assert.equal(attestedVehicle(actual,g,Y,Y).technical.power_hp,null);
 assert.equal(b.references.length,8);assert.ok(b.references.every(r=>r.decision!=='pending'));for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.deepEqual(actual.research_batches.find(x=>x.id==='historical-1975-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Yamaha TT500']);
});
test('1978 seed preserves local edits and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1978 images retain individual rights and qualify related versions',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1978-honda-cbx').media.photo.license.name,'Public domain');assert.equal(v('1978-honda-cbx').media.photo.author,'Andrés Teixidó');assert.equal(v('1978-yamaha-sr500').media.photo.match,'approximate');assert.equal(v('1978-suzuki-gs1000').media.photo.match,'approximate');assert.match(v('1978-suzuki-gs1000').media.photo.reviewNote,/GS1000S/);assert.equal(v('1978-kawasaki-z1r').media.photo.author,'Rikita');
 const reviews=await read('../data/photo-reviews.json');assert.ok(reviews['1978-suzuki-gs1000'].photos.some(p=>p.fileTitle.includes('GS1000R')&&!p.approved));assert.ok(reviews['1978-yamaha-sr500'].photos.some(p=>p.fileTitle.includes('left view')&&!p.approved));const a=await read('../data/photo-candidates-1978.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);
});
