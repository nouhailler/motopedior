// Read only the active Workbox precache. Never combine generations or fall back
// to arbitrary cache names/network fragments when an installation is incomplete.
export async function offlineCatalogResponse(match){
 try{
  const index=await match('/catalog/index.json');
  if(!index?.ok)throw Error('Index absent');
  const manifest=await index.json();
  if(manifest.format!=='motopedia-offline-parts-v1'||!Number.isSafeInteger(manifest.bytes)||manifest.bytes<=0||!Array.isArray(manifest.parts)||!manifest.parts.length)throw Error('Index invalide');
  const seen=new Set();
  const chunks=await Promise.all(manifest.parts.map(async part=>{
   if(!/^\/catalog\/part-\d+-[a-f0-9]{16}\.json$/.test(part.url)||seen.has(part.url)||!Number.isSafeInteger(part.bytes)||part.bytes<=0)throw Error('Partie invalide');
   seen.add(part.url);
   const response=await match(part.url);
   if(!response?.ok)throw Error('Partie absente');
   const body=await response.text();
   if(new TextEncoder().encode(body).length!==part.bytes)throw Error('Partie tronquée');
   const text=JSON.parse(body);if(typeof text!=='string')throw Error('Format de partie invalide');return text;
  }));
  const text=chunks.join('');
  if(new TextEncoder().encode(text).length!==manifest.bytes)throw Error('Catalogue tronqué');
  JSON.parse(text);
  return new Response(text,{headers:{'Content-Type':'application/json; charset=utf-8'}});
 }catch{
  return new Response('Inventaire local incomplet. Reconnectez-vous pour terminer la mise à jour.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }
}
