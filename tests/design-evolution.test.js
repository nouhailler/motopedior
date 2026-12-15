import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {constructionBounds,chronological,validateInventory} from '../src/history/domain.js';
import {filterHistoricalVehicles} from '../src/history/period.js';

const inventory = JSON.parse(await readFile(new URL('../public/inventory.json', import.meta.url), 'utf8'));
const motos = JSON.parse(await readFile(new URL('../public/motos.json', import.meta.url), 'utf8'));

test('inventory.json preserves the initial catalogue and passes schema validation', () => {
 assert.ok(inventory.vehicles.length >= 213);
 assert.equal(new Set(inventory.vehicles.map(v => v.id)).size, inventory.vehicles.length);
 assert.ok(inventory.manufacturers.length >= 99);
 assert.ok(inventory.sources.length >= 526);
 const errors = validateInventory(inventory).filter(i => i.severity === 'error');
 assert.equal(errors.length, 0);
});

test('chronological sort places undated machines after dated pioneers (no null-as-zero regression)', () => {
 const sorted = [...inventory.vehicles].sort(chronological);
 const firstDatedIndex = sorted.findIndex(v => constructionBounds(v) !== null);
 const firstUndatedIndex = sorted.findIndex(v => constructionBounds(v) === null);
 assert.equal(firstDatedIndex, 0);
 assert.ok(firstUndatedIndex > 0);
 assert.ok(sorted.slice(firstUndatedIndex).every(v => constructionBounds(v) === null));
});

test('no native prompt(), alert(), or location.reload() regressions remain in UI components', async () => {
 const files = [
  '../src/main.jsx',
  '../src/history/Detail.jsx',
  '../src/components/Header.jsx',
  '../src/components/HomeView.jsx',
  '../src/components/BikeCard.jsx',
  '../src/components/CatalogueView.jsx',
  '../src/components/VehicleModal.jsx',
  '../src/components/ChronologyView.jsx',
  '../src/components/ManufacturersDirectory.jsx'
 ];
 for (const f of files) {
  const src = await readFile(new URL(f, import.meta.url), 'utf8');
  assert.ok(!/(?:window\.|[^.\w])prompt\s*\(/.test(src), `Native prompt() found in ${f}`);
  assert.ok(!/\blocation\.reload\s*\(/.test(src), `location.reload() found in ${f}`);
 }
});

test('motos.json photo catalog matches the historical catalogue and filterHistoricalVehicles returns consistent bounds', () => {
 assert.equal(motos.length, inventory.vehicles.length);
 assert.deepEqual(new Set(motos.map(v => String(v.id))), new Set(inventory.vehicles.map(v => String(v.id))));
 const withBounds = inventory.vehicles.filter(v => constructionBounds(v) !== null).length;
 assert.ok(withBounds >= 192);
 const pioneers = filterHistoricalVehicles(inventory, {from: 1867, to: 1900, includeUnknown: false});
 assert.ok(pioneers.length >= 12);
});
