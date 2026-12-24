// Optional real-browser check, using only a disposable local profile and server.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,extname} from 'node:path';
import {createHash} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';

const root=resolve('dist'),profile=await mkdtemp(resolve(tmpdir(),'motopedia-pwa-'));
const expected=await readFile(resolve(root,'inventory.json'),'utf8');
const source=JSON.parse(expected),before=await readFile('data/migrations/catalogue-332-before-1964.json','utf8');
const photos=source.vehicles.filter(v=>v.id.startsWith('1964-')).map(v=>v.media.photo.local['800']);
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname==='/__before.json'){res.setHeader('Content-Type','application/json');res.end(before);return}
  const path=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!path.startsWith(root+'/'))throw Error('Outside test build');
  res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');res.end(await readFile(path));
 }catch{res.writeHead(404);res.end('Not found')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base=`http://127.0.0.1:${server.address().port}`;
let chrome,ws;
try{
 chrome=spawn(process.env.MOTOPEDIA_CHROME||'chromium',['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-background-networking','--no-first-run','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:['ignore','ignore','pipe']});
 let errors='';chrome.stderr.on('data',b=>errors+=b);let launchError;chrome.on('error',e=>launchError=e);
 let port;
 for(let i=0;i<150;i++){
  if(launchError)throw launchError;
  if(chrome.exitCode!==null)throw Error('Chromium failed: '+errors.slice(-1200));
  try{port=(await readFile(resolve(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];break}catch{await delay(100)}
 }
 assert.ok(port,'Chromium debugging endpoint unavailable');
 const targets=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
 ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})});
 let serial=0;const pending=new Map();
 ws.addEventListener('message',event=>{
  const message=JSON.parse(event.data),entry=pending.get(message.id);if(!entry)return;
  pending.delete(message.id);clearTimeout(entry.timer);message.error?entry.reject(Error(message.error.message)):entry.resolve(message.result);
 });
 const send=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++serial,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method))},25000);
  pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));
 });
 const evaluate=async expression=>{
  const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;
 };
 await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await send('Page.navigate',{url:base});
 for(let i=0;i<100;i++){try{if(await evaluate(`location.origin===${JSON.stringify(base)}&&document.readyState==='complete'`))break}catch{}await delay(100)}
 await evaluate(`(async()=>{await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));return true})()`);
 // Simulate an existing user's catalogue, note and collection before seed update.
 await evaluate(`(async()=>{const old=await(await fetch('/__before.json')).json();old.vehicles[0].review.note='Note locale conservée';const db=await new Promise((r,j)=>{const q=indexedDB.open('motopedia',2);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});await new Promise((r,j)=>{const tx=db.transaction(['historical_inventory','state'],'readwrite');tx.objectStore('historical_inventory').put(old,'main');tx.objectStore('state').put({'Mes favoris':['1963-honda-cz100']},'collections');tx.oncomplete=r;tx.onerror=()=>j(tx.error)});db.close();return true})()`);
 await evaluate(`Promise.all(${JSON.stringify(photos)}.map(url=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(true);i.onerror=()=>j(Error('Image unavailable'));i.src=url})))`);
 // Ensure image bodies, not just decoded browser images, reached the SW cache.
 for(let i=0;i<50;i++){
  const cached=await evaluate(`(async()=>{const c=await caches.open('moto-browsing-v2');return(await Promise.all(${JSON.stringify(photos)}.map(u=>c.match(u)))).every(Boolean)})()`);
  if(cached)break;if(i===49)throw Error('New photos not cached');await delay(100);
 }
 await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 const offline=await evaluate(`(async()=>{const r=await fetch('/inventory.json');const text=await r.text();return{status:r.status,count:JSON.parse(text).vehicles.length,hash:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(b=>b.toString(16).padStart(2,'0')).join('')}})()`);
 assert.equal(offline.status,200);assert.equal(offline.count,source.vehicles.length);assert.equal(offline.hash,createHash('sha256').update(expected).digest('hex'));
 await send('Page.reload');await delay(1800);
 const stored=await evaluate(`(async()=>{const db=await new Promise((r,j)=>{const q=indexedDB.open('motopedia',2);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});const get=(store,key)=>new Promise((r,j)=>{const q=db.transaction(store).objectStore(store).get(key);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});const inv=await get('historical_inventory','main'),collections=await get('state','collections');db.close();return{count:inv.vehicles.length,note:inv.vehicles[0].review.note,collections,rendered:document.querySelector('#root').textContent.length>200}})()`);
 assert.equal(stored.count,source.vehicles.length);assert.equal(stored.note,'Note locale conservée');assert.deepEqual(stored.collections,{'Mes favoris':['1963-honda-cz100']});assert.equal(stored.rendered,true);
 const screenshot=await send('Page.captureScreenshot',{format:'png'});await writeFile('/tmp/motopedia-1964-offline.png',Buffer.from(screenshot.data,'base64'));
 const incomplete=await evaluate(`(async()=>{for(const name of await caches.keys())if(name.startsWith('workbox-precache')){const c=await caches.open(name);const q=(await c.keys()).find(q=>new URL(q.url).pathname.startsWith('/catalog/part-'));if(q){await c.delete(q);break}}return(await fetch('/inventory.json')).status})()`);
 assert.equal(incomplete,503);
 console.log(`Chromium mobile 390×844 : ${offline.count} fiches intégrales hors ligne, 4 photos récentes en cache, rechargement/mise à jour 332→${stored.count}, note/favoris conservés, partie absente → 503.`);
}finally{
 ws?.close();if(chrome&&chrome.exitCode===null){chrome.kill('SIGTERM');await Promise.race([new Promise(r=>chrome.once('exit',r)),delay(3000)]);if(chrome.exitCode===null)chrome.kill('SIGKILL')}
 await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
