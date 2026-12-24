import test from 'node:test';
import assert from 'node:assert/strict';
import {partitionCatalog} from '../scripts/offline-catalog-build.mjs';
import {OFFLINE_CATALOG_MAX_BYTES} from '../scripts/offline-catalog-config.mjs';
import {offlineCatalogResponse} from '../src/offline-catalog.js';
const cacheOf=({manifest,files})=>new Map([['/catalog/index.json',JSON.stringify(manifest)],...files]);
const matcher=cache=>async url=>cache.has(url)?new Response(cache.get(url)):undefined;
test('offline parts preserve Unicode, escapes, nulls and nested extension fields',async()=>{
 const inventory={label:'🏍️ été 日本 🇨🇭 " \\ \n',extension:{unknown:null},vehicles:[{id:'1',name:'Moto'}]};
 const result=partitionCatalog(inventory,7);assert.ok(result.files.size>2);
 for(const body of result.files.values())assert.ok(!JSON.parse(body).includes('\ufffd'));
 const response=await offlineCatalogResponse(matcher(cacheOf(result)));assert.equal(response.status,200);assert.deepEqual(await response.json(),inventory);
});
test('catalogues above six MiB keep every field in bounded deterministic parts',async()=>{
 const inventory={schema_version:2,vehicles:[{id:'large',description:'é'.repeat(OFFLINE_CATALOG_MAX_BYTES/2+1)}]};
 const a=partitionCatalog(inventory),b=partitionCatalog(inventory);assert.deepEqual(a,b);assert.ok(a.manifest.bytes>OFFLINE_CATALOG_MAX_BYTES);
 for(const p of a.manifest.parts)assert.ok(p.bytes<=OFFLINE_CATALOG_MAX_BYTES);
 assert.deepEqual(await (await offlineCatalogResponse(matcher(cacheOf(a)))).json(),inventory);
});
test('an absent or truncated part returns 503 instead of a partial catalogue',async()=>{
 const result=partitionCatalog({vehicles:[{id:'retained',note:'keep all data'}]},12);
 for(const corrupt of [cache=>cache.delete(result.manifest.parts[1].url),cache=>cache.set(result.manifest.parts[0].url,'"truncated"')]){
  const cache=cacheOf(result);corrupt(cache);const response=await offlineCatalogResponse(matcher(cache));assert.equal(response.status,503);
 }
});
test('invalid descriptors, duplicate parts and non-string payloads are rejected',async()=>{
 const result=partitionCatalog({value:'non-empty'});
 for(const change of [m=>m.format='unknown',m=>m.parts.push(m.parts[0]),m=>m.parts[0].url='https://example.org/other.json',m=>m.bytes++]){
  const copy=structuredClone(result);change(copy.manifest);assert.equal((await offlineCatalogResponse(matcher(cacheOf(copy)))).status,503);
 }
 const copy=structuredClone(result);copy.files.set(copy.manifest.parts[0].url,'0');copy.manifest.parts[0].bytes=1;assert.equal((await offlineCatalogResponse(matcher(cacheOf(copy)))).status,503);
 assert.equal((await offlineCatalogResponse(async()=>undefined)).status,503);
});
test('an incomplete update cannot borrow missing parts from an older generation',async()=>{
 const old=partitionCatalog({release:'old',vehicles:[{id:'before'}]},12),next=partitionCatalog({release:'new',vehicles:[{id:'after'}]},12);
 const cache=cacheOf(old);cache.set('/catalog/index.json',JSON.stringify(next.manifest));
 assert.equal((await offlineCatalogResponse(matcher(cache))).status,503);
 for(const [url,body]of next.files)cache.set(url,body);
 assert.deepEqual(await (await offlineCatalogResponse(matcher(cache))).json(),JSON.parse(next.text));
});
test('unreadable cached data and failed cache reads fail without a network fallback',async()=>{
 const result=partitionCatalog({value:'complete'});const cache=cacheOf(result);cache.set('/catalog/index.json','not JSON');assert.equal((await offlineCatalogResponse(matcher(cache))).status,503);
 assert.equal((await offlineCatalogResponse(async()=>{throw Error('cache unavailable')})).status,503);
 assert.throws(()=>partitionCatalog({},3),/Taille/);
});
