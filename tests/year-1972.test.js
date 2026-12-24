import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1972} from '../scripts/add-1972.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const Y=1972;
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-363-before-1972.json','../data/migrations/catalogue-367-before-1973.json','../data/verified-1972.json','../data/research-1972.json','../public/motos.json'].map(read));
test('1972 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,367);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1972(actual,c,b,photos).inventory,actual));
});
test('1972 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1971,1973]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1972(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1972(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1973;assert.throws(()=>integrate1972(before,input,b),/Attestation annuelle/);
});
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1972 separates similar names, actual displacement and qualified weights',()=>{
 assert.equal(periodStats(actual,Y,Y).documented,7);assert.equal(filterHistoricalVehicles(actual,{year:Y}).length,7);assert.equal(c.models.length,4);
 const h=v('1972-honda-cb350four');assert.equal(h.technical.cylinders,4);assert.equal(h.technical.displacement_cc,null);assert.equal(h.technical.power_hp,34);assert.equal(h.technical.weight_kg,184);assert.equal(h.dates.commercialization_year.year,1972);assert.equal(h.dates.production_start_year.year,null);assert.ok(h.relationships.some(r=>r.target_id==='1971-honda-cb500four'));
 const g=v('1972-suzuki-gt380');assert.equal(g.technical.displacement_cc,371);assert.equal(g.technical.cylinders,3);assert.match(g.technical.cooling,/Air/);assert.equal(g.technical.gears,6);assert.equal(g.technical.power_hp,38);assert.equal(g.technical.power_kw,27.9);assert.equal(g.technical.weight_kg,183);assert.equal(g.technical.brakes,null);assert.ok(g.justifications.some(j=>/Wet/.test(j.note)&&/avril 1972/.test(j.note)));
 const k=v('1972-kawasaki-h2');assert.equal(k.technical.cylinders,3);assert.equal(k.technical.displacement_cc,null);assert.equal(k.technical.power_hp,null);assert.equal(k.dates.commercialization_year.year,1972);assert.deepEqual(v('7'),before.vehicles.find(v=>v.id==='7'));assert.notEqual(k.id,'7');
 const t=v('1972-yamaha-tx750');assert.equal(t.technical.cylinders,2);assert.equal(t.technical.displacement_cc,743);assert.equal(t.technical.power_hp,63);assert.equal(t.technical.power_kw,46.3);assert.equal(t.technical.torque_nm,68.6);assert.equal(t.technical.weight_kg,210);assert.equal(t.technical.gears,null);assert.equal(t.dates.production_start_year.year,null);
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,Y);assert.equal(v(m.id).dates.prototype_year.year,null)}
});
test('1972 reuses three annual families and preserves deferred leads',()=>{
 assert.equal(c.attestations.length,3);assert.equal(periodStats(actual,Y,Y).continued,3);assert.deepEqual(c.attestations.map(a=>a.vehicle_id).sort(),['1970-bmw-r60-5','1970-bmw-r75-5','4']);
 assert.ok(!c.attestations.some(a=>a.vehicle_id==='1967-kawasaki-a7ss'));assert.equal(v('4').existence_verified,false);assert.equal(b.references.length,7);assert.ok(b.references.every(r=>r.decision!=='pending'));
 for(const id of ['4','1970-bmw-r60-5','1970-bmw-r75-5'])assert.equal(attestedVehicle(actual,v(id),Y,Y).technical.displacement_cc,null);
 for(const [year,name] of [[1969,'Suzuki T350'],[1970,'Yamaha DX250'],[1971,'Yamaha HX90']])assert.ok(actual.research_batches.find(x=>x.id===`historical-${year}-v1`).references.some(r=>r.name===name&&r.decision==='pending'));
});
test('1972 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1972 local photos preserve rights, detail-only views and later model year notes',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){assert.deepEqual(v(row.id).media.photo,row.photo);assert.deepEqual(v(row.id).media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author&&p.originalUrl&&p.thumbnailUrl&&p.sourcePage&&p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const path of Object.values(p.local))await access(new URL('../public'+path,import.meta.url))}
 }
 for(const id of ['1972-honda-cb350four','1972-suzuki-gt380','1972-kawasaki-h2'])assert.equal(v(id).media.photo.match,'exact');
 assert.match(v('1972-suzuki-gt380').media.gallery[0].reviewNote,/Détail/);assert.match(v('1972-suzuki-gt380').media.photo.reviewNote,/avril 1972/);
 const t=v('1972-yamaha-tx750').media.photo;assert.equal(t.match,'approximate');assert.equal(t.license.name,'CC BY-SA 3.0');assert.match(t.reviewNote,/juin 1973/);assert.match(t.reviewNote,/rénovation/);
 const reviews=await read('../data/photo-reviews.json');assert.ok(reviews['1972-yamaha-tx750'].photos.some(p=>p.fileTitle.includes('Z650')&&!p.approved));assert.ok(reviews['1972-kawasaki-h2'].photos.some(p=>p.fileTitle.includes('My 1972')&&!p.approved));
 const a=await read('../data/photo-candidates-1972.json');assert.equal(a.editorialDecisions.filter(d=>d.approved).length,6);
});
