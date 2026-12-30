import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1979} from '../scripts/add-1979.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1979;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-389-before-1979.json','../data/migrations/catalogue-393-before-1980.json','../data/verified-1979.json','../data/research-1979.json','../public/motos.json'].map(read));
test('1979 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,393);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1979(actual,c,b,photos).inventory,actual));
});
test('1979 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1978,1980]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1979(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1979(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1980;assert.throws(()=>integrate1979(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1979 scopes CB900F, Z1300 markets, Pantah units and TZ350 customer-racer specifications',()=>{
 assert.equal(c.models.length,4);assert.equal(periodStats(actual,Y,Y).documented,7);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,7);
 const h=v('1979-honda-cb900f');assert.equal(h.technical.displacement_cc,901);assert.equal(h.technical.cylinders,4);assert.equal(h.technical.gears,5);assert.equal(h.technical.power_hp,95);assert.equal(h.technical.weight_kg,232);assert.equal(h.dates.commercialization_year.year,1979);assert.equal(h.dates.production_end_year.year,null);assert.ok(h.justifications.some(j=>/À SEC/.test(j.note)));assert.ok(h.justifications.some(j=>/1979–1980/.test(j.note)));
 const z=v('1979-kawasaki-z1300');assert.equal(z.technical.displacement_cc,1286);assert.equal(z.technical.cylinders,6);assert.equal(z.technical.cooling,'Liquide');assert.equal(z.technical.gears,5);assert.equal(z.technical.power_hp,null);assert.equal(z.technical.torque_nm,null);assert.equal(z.technical.weight_kg,null);assert.match(z.technical.transmission,/Arbre/);assert.ok(z.justifications.some(j=>/version allemande/.test(j.note)));
 const p=v('1979-ducati-pantah500');assert.equal(p.technical.displacement_cc,498.9);assert.equal(p.technical.cylinders,2);assert.equal(p.technical.power_hp,45);assert.equal(p.technical.power_kw,null);assert.equal(p.technical.weight_kg,180);assert.equal(p.technical.gears,5);assert.ok(p.justifications.some(j=>/À SEC/.test(j.note)));assert.ok(p.justifications.some(j=>/50–53 PS/.test(j.note)));assert.equal(p.dates.prototype_year.year,null);
 const t=v('1979-yamaha-tz350');assert.equal(t.technical.displacement_cc,347);assert.equal(t.technical.cylinders,2);assert.equal(t.technical.gears,6);assert.equal(t.technical.power_hp,58);assert.equal(t.technical.power_kw,42.7);assert.equal(t.technical.weight_kg,null);assert.equal(t.technical.cooling,'Liquide');assert.ok(t.specializations.includes('competition'));assert.equal(t.dates.production_start_year.year,null);assert.equal(t.dates.prototype_year.year,null);assert.ok(t.justifications.some(j=>/pas le début de toute la famille/.test(j.note)));
});
test('1979 reuses three closed periods without inventing other continuities',()=>{
 assert.equal(c.attestations.length,3);assert.equal(periodStats(actual,Y,Y).continued,3);assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1976-bmw-r100rs','1977-kawasaki-z650','1978-honda-cbx']);
 for(const id of ['1973-bmw-r90s','1976-yamaha-gx750','1976-suzuki-gs750','1977-suzuki-gs550','1970-bmw-r75-5','1970-bmw-r60-5','4'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 const h=v('1978-honda-cbx');assert.equal(h.technical.cylinders,6);const a=c.attestations.find(a=>a.vehicle_id===h.id);assert.ok(!Object.hasOwn(a,'technical'));assert.equal(attestedVehicle(actual,h,Y,Y).technical.cylinders,null);
 assert.equal(b.references.length,7);assert.ok(b.references.every(r=>r.decision!=='pending'));for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.deepEqual(actual.research_batches.find(x=>x.id==='historical-1975-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Yamaha TT500']);
});
test('1979 seed preserves local edits and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1979 photos retain individual rights and disclose later or earlier versions',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),7);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1979-honda-cb900f').media.photo.match,'approximate');assert.match(v('1979-honda-cb900f').media.gallery[0].reviewNote,/1982/);assert.equal(v('1979-kawasaki-z1300').media.photo.author,'Zweiradmuseum Neckarsulm');assert.equal(v('1979-kawasaki-z1300').media.photo.match,'exact');assert.match(v('1979-ducati-pantah500').media.photo.reviewNote,/1980/);assert.equal(v('1979-yamaha-tz350').media.photo.match,'approximate');assert.match(v('1979-yamaha-tz350').media.photo.reviewNote,/63 HP/);
 const reviews=await read('../data/photo-reviews.json');assert.ok(reviews['1979-ducati-pantah500'].photos.some(p=>p.fileTitle.includes('TT2')&&!p.approved));assert.ok(reviews['1979-yamaha-tz350'].photos.some(p=>p.fileTitle.includes('YZR350')&&!p.approved));const a=await read('../data/photo-candidates-1979.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,7);
});
