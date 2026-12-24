import {readFile,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {OFFLINE_CATALOG_MAX_BYTES} from './offline-catalog-config.mjs';
import {offlineCatalogResponse} from '../src/offline-catalog.js';
const read=async p=>JSON.parse(await readFile(p,'utf8'));
const source=await read('public/inventory.json');
assert.deepEqual(await read('dist/inventory.json'),source,'Le build doit conserver tous les faits documentaires');
const sw=await readFile('dist/sw.js','utf8');
const precached=new Set([...sw.matchAll(/(?:["']?url["']?)\s*:\s*["']([^"']+)["']/g)].map(m=>m[1]));
const manifest=await read('dist/catalog/index.json');
for(const file of ['catalog/index.json','motos.json',...manifest.parts.map(p=>p.url.slice(1))]){
 assert.ok(precached.has(file),`${file} doit être précaché`);
 assert.ok((await stat('dist/'+file)).size<=OFFLINE_CATALOG_MAX_BYTES,`${file} dépasse le budget partagé`);
}
assert.ok(!precached.has('inventory.json'),'Le catalogue intégral est servi par assemblage des parties');
const response=await offlineCatalogResponse(async url=>new Response(await readFile('dist'+url,'utf8')));
assert.equal(response.status,200);assert.deepEqual(await response.json(),source,'Le service worker doit restituer exactement le catalogue intégral');
console.log(`Catalogue hors ligne vérifié : ${manifest.bytes} octets, ${manifest.parts.length} parties intégrales précachées sous 6 Mio chacune.`);
