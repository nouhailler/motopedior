import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFile,access} from 'node:fs/promises';
import {integrate1962} from '../scripts/add-1962.mjs';
import {validateInventory} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles} from '../src/history/period.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b,photos]=await Promise.all(['../data/migrations/catalogue-324-before-1962.json','../data/migrations/catalogue-328-before-1963.json','../data/verified-1962.json','../data/research-1962.json','../public/motos.json'].map(read));
test('1962 preserves old vehicles and makers and imports idempotently',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,328);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1962(actual,c,b,photos).inventory,actual));
});
test('1962 rejects wrong dates and unsuitable construction sources',()=>{
 for(const year of [null,1961,1963]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1962(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1962(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1963;assert.throws(()=>integrate1962(before,input,b),/Attestation annuelle/);
});
test('1962 separates successors, scramblers, racers and year-range evidence',()=>{
 const s=periodStats(actual,1962,1962);assert.equal(s.documented,14);assert.equal(s.continued,10);assert.equal(s.competition,1);
 assert.equal(c.models.length,4);assert.equal(c.attestations.length,10);assert.equal(filterHistoricalVehicles(actual,{year:1962}).length,14);
 const v=id=>actual.vehicles.find(v=>v.id===id);
 const y=v('1962-yamaha-yds2');assert.equal(y.technical.displacement_cc,246);assert.equal(y.technical.power_hp,23);assert.equal(y.technical.power_kw,16.9);assert.equal(y.technical.gears,null);assert.ok(y.relationships.some(r=>r.type==='successor_of'&&r.target_id==='1959-yamaha-yds1'));
 const n=v('1962-norton-650ss');assert.equal(n.technical.displacement_cc,null);assert.equal(n.dates.production_start_year.year,1962);assert.equal(n.dates.production_end_year.year,1968);assert.match(n.justifications.find(j=>j.code==='scope_of_specifications').note,/1961/);
 const cl=v('1962-honda-cl72');assert.equal(cl.technical.displacement_cc,null);assert.deepEqual(cl.specializations,['off_road']);assert.ok(cl.relationships.some(r=>r.type==='related_to'&&r.target_id==='1960-honda-cb72'));assert.equal(cl.technical.power_hp,null);
 const cr=v('1962-honda-cr93');assert.deepEqual(cr.specializations,['competition']);assert.equal(cr.technical.displacement_cc,null);assert.match(cr.description,/sécurité/);assert.equal(cr.dates.commercialization_year.year,1962);
 for(const m of c.models){assert.equal(v(m.id).documented_construction.year,1962);assert.equal(v(m.id).dates.prototype_year.year,null)}
 assert.equal(actual.manufacturers.length,before.manufacturers.length);
});
test('1962 annual views keep the existing Bonneville and leave unproved continuities out',()=>{
 const t=actual.vehicles.find(v=>v.id==='4');assert.equal(attestedVehicle(actual,t,1962,1962).technical.power_hp,null);assert.equal(t.existence_verified,false);
 assert.equal(actual.vehicles.filter(v=>v.name.toLowerCase().includes('bonneville')).length,1);
 for(const id of ['1955-bmw-r50','1955-bmw-r69','1956-bmw-r26','1956-bmw-r60','1945-bsa-b31','1961-honda-rc162'])assert.ok(!c.attestations.some(a=>a.vehicle_id===id));
 assert.ok(c.attestations.some(a=>a.vehicle_id==='1960-bmw-r27'));assert.ok(c.attestations.some(a=>a.vehicle_id==='1960-bmw-r69s'));
});
test('1962 seed preserves local edits and complete JSON/CSV exports',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,4);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
test('1962 six licensed local photos retain group-view and millesime limits',async()=>{
 const rows=c.models.map(m=>photos.find(p=>p.id===m.id));assert.ok(rows.every(r=>r?.photo));assert.equal(rows.reduce((n,r)=>n+1+r.gallery.length,0),6);
 for(const row of rows){const media=actual.vehicles.find(v=>v.id===row.id).media;assert.deepEqual(media.photo,row.photo);assert.deepEqual(media.gallery,row.gallery);
  for(const p of [row.photo,...row.gallery]){assert.equal(p.license.status,'allowed');assert.ok(p.author);assert.ok(p.originalUrl);assert.ok(p.thumbnailUrl);assert.match(p.sourcePage,/commons.wikimedia.org\/wiki\/File:/);assert.ok(p.reviewNote);assert.equal(Object.keys(p.local).length,3);for(const asset of Object.values(p.local))await access(new URL('../public'+asset,import.meta.url))}
 }
 const y=rows.find(r=>r.id==='1962-yamaha-yds2');assert.equal(y.photo.match,'approximate');assert.match(y.photo.reviewNote,/premier plan/);assert.equal(y.photo.license.name,'CC0');
 const n=rows.find(r=>r.id==='1962-norton-650ss');assert.equal(n.gallery[1].match,'approximate');assert.match(n.gallery[1].reviewNote,/1965/);
 const reviews=await read('../data/photo-reviews.json');assert.equal(reviews[n.id].photos.find(p=>p.fileTitle.includes('Mercury')).approved,false);assert.equal(reviews[y.id].photos.find(p=>p.fileTitle.includes('YDS-1')).approved,false);
});
