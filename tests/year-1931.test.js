import test from 'node:test';
import {isDeepStrictEqual} from 'node:util';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {integrate1931} from '../scripts/add-1931.mjs';
import {validateInventory,sourceRecordId} from '../src/history/domain.js';
import {periodStats,filterHistoricalVehicles,filterResearchReferences} from '../src/history/period.js';
import {appendSeedAdditions} from '../src/history/seed-update.js';
import {attestedVehicle} from '../src/history/attestations.js';
import {exportJSON,parseInventoryJSON,exportCSV,parseInventoryCSV} from '../src/history/serialization.js';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const [before,actual,c,b]=await Promise.all(['../data/migrations/catalogue-145-before-1931.json','../data/migrations/catalogue-183-before-1932.json','../data/verified-1931.json','../data/research-1931.json'].map(read));
const v=id=>actual.vehicles.find(v=>v.id===id);
test('1931 preserves all 145 previous vehicles, manufacturers and brands; import is idempotent',()=>{
 for(const table of ['vehicles','manufacturers','brands'])assert.deepEqual(actual[table].slice(0,before[table].length),before[table]);
 assert.equal(actual.vehicles.length,183);assert.deepEqual(validateInventory(actual).filter(e=>e.severity==='error'),[]);
 assert.ok(isDeepStrictEqual(integrate1931(actual,c,b).inventory,actual),'Le second import doit rester inchangé');
});
test('construction proof is required, dates outside the batch and patents are excluded',()=>{
 for(const year of [null,1930,1932]){const input=structuredClone(c);input.models[0].construction.year=year;assert.throws(()=>integrate1931(before,input,b),/Construction datée/)}
 for(const type of ['patent','iconographic']){const input=structuredClone(c);input.sources[input.models[0].sources[0]].type=type;assert.throws(()=>integrate1931(before,input,b),/Preuve de construction/)}
 const input=structuredClone(c);input.attestations[0].year=1932;assert.throws(()=>integrate1931(before,input,b),/Attestation annuelle/);
 for(const name of ['Velocette MAC','BSA B21']){const r=b.references.find(r=>r.name.startsWith(name));assert.ok(r);assert.equal(r.assessment,'rejected');assert.equal(r.vehicle_id,null)}
});
test('production, delivery and construction remain distinct; uncertain values stay null',()=>{
 const r2=v('1931-bmw-r2');assert.match(r2.description,/30 octobre 1931/);assert.match(r2.description,/mars 1932/);assert.equal(r2.dates.commercialization_year.year,null);
 assert.equal(r2.documented_construction.year,1931);
 for(const m of c.models)assert.equal(v(m.id).dates.prototype_year.year,null);
 assert.equal(v('1931-moto-guzzi-sport-15').dates.production_start_year.year,null);
 assert.equal(v('1931-peugeot-p111').technical.displacement_cc,327);
 assert.equal(v('1931-ariel-4f-square-four').technical.displacement_cc,497);
 assert.equal(v('1931-automoto-a17').mechanical_details.engine_manufacturer,'Peugeot');
});
test('1930 families are reused; finish variants do not become duplicate models',()=>{
 assert.equal(c.attestations.length,10);assert.ok(!v('1931-terrot-hl'));assert.ok(!v('1931-terrot-hssl'));
 assert.equal(b.references.find(r=>r.name==='Terrot HL').vehicle_id,'1931-terrot-hst');
 assert.equal(b.references.find(r=>r.name==='Terrot HSSL').assessment,'variant');
 assert.equal(v('1931-henderson-kl-streamline').relationships[0].target_id,'1930-henderson-kj');
 assert.equal(attestedVehicle(actual,v('1930-nsu-501ts'),1931,1931).technical.displacement_cc,null);
 assert.equal(filterHistoricalVehicles(actual,{year:1931,country:'France'}).length,17);
});
test('counts separate families, variants, military machines, rejected and probable dossiers',()=>{
 const s=periodStats(actual,1931,1931);assert.equal(s.documented,46);assert.equal(s.variants,2);assert.equal(s.continued,10);assert.equal(s.tricycles,0);assert.equal(s.military,1);
 assert.equal(s.rejectedCandidates,7);assert.equal(s.probableCandidates,39);assert.equal(s.pendingCandidates,134);
 assert.equal(filterResearchReferences(b,{scope:'rejected'}).length,7);assert.equal(filterResearchReferences(b,{scope:'probable'}).length,39);
 const bad=structuredClone(actual);bad.research_batches.at(-1).references[0].assessment='invented';assert.ok(validateInventory(bad).some(e=>e.code==='research_assessment'));
});
test('source reassessments preserve the earlier record and its previous confidence',()=>{
 const reviews=Object.values(c.sources).filter(s=>s.review_revision);assert.ok(reviews.length>=3);
 for(const source of reviews){const prior=before.sources.find(s=>s.id===source.previous_source_id);assert.ok(prior);assert.deepEqual(actual.sources.find(s=>s.id===prior.id),prior);const fresh=actual.sources.find(s=>s.id===sourceRecordId(source));assert.ok(fresh);assert.equal(fresh.url,prior.url);assert.notEqual(fresh.id,prior.id);assert.equal(prior.reliability,'C');}
});
test('seed upgrades and exports preserve local edits, stable IDs, research and attestations',()=>{
 const local=structuredClone(before);local.vehicles[0].description='Texte local';local.collections=[{id:'local',vehicle_ids:[local.vehicles[0].id]}];
 const r=appendSeedAdditions(local,actual);assert.equal(r.added.length,38);assert.deepEqual(r.skipped,[]);assert.deepEqual(r.inventory.vehicles[0],local.vehicles[0]);assert.deepEqual(r.inventory.collections,local.collections);assert.equal(appendSeedAdditions(r.inventory,actual).changed,false);
 assert.deepEqual(parseInventoryJSON(exportJSON(actual)),actual);assert.deepEqual(parseInventoryCSV(exportCSV(actual)),actual);
});
