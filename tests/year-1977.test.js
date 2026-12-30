import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1977} from '../scripts/add-1977.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1977;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-381-before-1977.json','../data/migrations/catalogue-385-before-1978.json','../data/verified-1977.json','../data/research-1977.json','../public/motos.json'].map(read));
test('1977 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,385);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1977(actual,c,b,photos).inventory,actual));
});
test('1977 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1976,1978]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1977(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1977(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1978;assert.throws(()=>integrate1977(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1977 distinguishes twins, fours and thermal scooters and corroborates Suzuki torque',()=>{
 assert.equal(c.models.length,4);assert.equal(periodStats(actual,Y,Y).documented,6);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,6);
 const h=v('1977-honda-cb400t');assert.equal(h.technical.displacement_cc,395);assert.equal(h.technical.cylinders,2);assert.equal(h.technical.gears,5);assert.equal(h.technical.power_hp,40);assert.equal(h.technical.power_kw,null);assert.equal(h.technical.torque_nm,null);assert.equal(h.technical.weight_kg,181);assert.equal(h.dates.commercialization_year.year,1977);assert.equal(h.dates.prototype_year.year,null);assert.match(h.technical.engine_type,/trois soupapes/);
 const s=v('1977-suzuki-gs550');assert.equal(s.technical.displacement_cc,549);assert.equal(s.technical.cylinders,4);assert.equal(s.technical.gears,6);assert.equal(s.technical.power_hp,51);assert.equal(s.technical.power_kw,37.5);assert.equal(s.technical.torque_nm,41.2);assert.equal(s.technical.weight_kg,198);assert.ok(s.justifications.some(j=>/À SEC/.test(j.note)));assert.ok(s.justifications.some(j=>/41,1 kg-m/.test(j.note)));assert.ok(c.sources['gs550-jp']);
 const z=v('1977-kawasaki-z650');assert.equal(z.technical.displacement_cc,652);assert.equal(z.technical.cylinders,4);assert.equal(z.technical.gears,5);assert.equal(z.technical.power_hp,64);assert.equal(z.technical.power_kw,null);assert.equal(z.technical.weight_kg,211);assert.equal(z.dates.production_start_year.year,1976);assert.equal(z.dates.production_end_year.year,1983);assert.equal(z.presentation_date?.year??null,null);assert.equal(z.dates.prototype_year.year,null);
 const p=v('1977-yamaha-passol');assert.equal(p.technical.displacement_cc,49);assert.equal(p.technical.cylinders,1);assert.equal(p.technical.power_hp,2.3);assert.equal(p.technical.power_kw,1.7);assert.equal(p.technical.weight_kg,45);assert.equal(p.technical.gears,null);assert.match(p.technical.engine_type,/deux-temps/);assert.ok(p.justifications.some(j=>/Passola/.test(j.note)));
});
test('1977 reuses documented R100RS and GX750II without copying specifications or R90S',()=>{
 assert.equal(c.attestations.length,2);assert.equal(periodStats(actual,Y,Y).continued,2);assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1976-bmw-r100rs','1976-yamaha-gx750']);
 for(const id of ['1973-bmw-r90s','1970-bmw-r75-5','1970-bmw-r60-5','4'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 const g=v('1976-yamaha-gx750');assert.equal(g.technical.power_hp,60);const a=c.attestations.find(a=>a.vehicle_id===g.id);assert.match(a.note,/67 PS/);assert.ok(!Object.hasOwn(a,'technical'));assert.equal(attestedVehicle(actual,g,Y,Y).technical.power_hp,null);assert.equal(v('1973-bmw-r90s').dates.production_end_year.year,1976);
 assert.equal(b.references.length,6);assert.ok(b.references.every(r=>r.decision!=='pending'));for(const old of before.research_batches)assert.deepEqual(actual.research_batches.find(x=>x.id===old.id),old);assert.deepEqual(actual.research_batches.find(x=>x.id==='historical-1975-v1').references.filter(r=>r.decision==='pending').map(r=>r.name),['Yamaha TT500']);
});
test('1977 seed preserves local edits and complete exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1977 images retain individual rights and reject misleading model names',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),7);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 assert.equal(v('1977-honda-cb400t').media.photo.match,'approximate');assert.equal(v('1977-honda-cb400t').media.gallery[0].license.name,'CC BY 2.0');assert.equal(v('1977-suzuki-gs550').media.photo.author,'NESR');assert.match(v('1977-suzuki-gs550').media.gallery[0].reviewNote,/Détail/);assert.equal(v('1977-kawasaki-z650').media.photo.author,'Daveymat');assert.equal(v('1977-yamaha-passol').media.photo.match,'exact');
 const reviews=await read('../data/photo-reviews.json');assert.ok(reviews['1977-yamaha-passol'].photos.some(p=>p.fileTitle.includes('Passol-L')&&!p.approved));assert.ok(reviews['1977-honda-cb400t'].photos.some(p=>p.fileTitle.includes('III')&&!p.approved));const a=await read('../data/photo-candidates-1977.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,7);
});
