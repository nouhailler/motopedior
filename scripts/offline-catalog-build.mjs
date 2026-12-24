import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {OFFLINE_CATALOG_MAX_BYTES} from './offline-catalog-config.mjs';

// Partition the UTF-8 representation, preserving every field and character.
// Parts are JSON strings; the original /inventory.json remains a normal full JSON.
export function partitionCatalog(inventory,partBytes=2*1024*1024){
 if(!Number.isInteger(partBytes)||partBytes<4)throw Error('Taille de partie invalide');
 const text=JSON.stringify(inventory),raw=Buffer.from(text),files=new Map(),parts=[];
 for(let start=0;start<raw.length;){
  let end=Math.min(start+partBytes,raw.length);
  while(end<raw.length&&(raw[end]&0xc0)===0x80)end--;
  const body=JSON.stringify(raw.subarray(start,end).toString('utf8'));
  const digest=createHash('sha256').update(body).digest('hex').slice(0,16);
  const url=`/catalog/part-${parts.length}-${digest}.json`;
  const bytes=Buffer.byteLength(body);
  if(bytes>OFFLINE_CATALOG_MAX_BYTES)throw Error('Partie hors du budget de précache');
  parts.push({url,bytes});files.set(url,body);start=end;
 }
 const manifest={format:'motopedia-offline-parts-v1',bytes:raw.length,parts};
 return {text,manifest,files};
}
export async function writeOfflineCatalog(outDir,inventory){
 const result=partitionCatalog(inventory);
 await mkdir(resolve(outDir,'catalog'),{recursive:true});
 await writeFile(resolve(outDir,'inventory.json'),result.text);
 for(const [url,body]of result.files)await writeFile(resolve(outDir,'.'+url),body);
 await writeFile(resolve(outDir,'catalog/index.json'),JSON.stringify(result.manifest));
 return result;
}
