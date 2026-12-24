import {readFile,writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {VitePWA} from 'vite-plugin-pwa';
import {OFFLINE_CATALOG_MAX_BYTES} from './scripts/offline-catalog-config.mjs';
import {writeOfflineCatalog} from './scripts/offline-catalog-build.mjs';

const pkg=JSON.parse(readFileSync(resolve('package.json'),'utf8'));
const APP_VERSION=pkg.version||'1.1.0';
const APP_RELEASE_DATE=new Date().toISOString();
const APP_BUILD_ID=`${APP_VERSION}-${APP_RELEASE_DATE.replace(/[^0-9]/g,'').slice(0,14)}`;

function getCatalogCount(){
 try{
  const inv=JSON.parse(readFileSync(resolve('public/inventory.json'),'utf8'));
  return Array.isArray(inv.vehicles)?inv.vehicles.length:0;
 }catch{
  return 0;
 }
}

const APP_CATALOG_COUNT=getCatalogCount();

const versionMetadataPlugin={
 name:'motopedia-version-metadata',
 configureServer(server){
  server.middlewares.use('/version.json',(_req,res)=>{
   res.setHeader('Content-Type','application/json; charset=utf-8');
   res.setHeader('Cache-Control','no-store, no-cache, must-revalidate');
   res.end(JSON.stringify({
    version:APP_VERSION,
    releaseDate:APP_RELEASE_DATE,
    buildId:APP_BUILD_ID,
    catalogCount:APP_CATALOG_COUNT,
    environment:'development'
   }));
  });
 },
 async writeBundle(options){
  const outDir=options.dir||'dist';
  await writeFile(
   resolve(outDir,'version.json'),
   JSON.stringify({
    version:APP_VERSION,
    releaseDate:APP_RELEASE_DATE,
    buildId:APP_BUILD_ID,
    catalogCount:APP_CATALOG_COUNT,
    environment:'production'
   },null,2)
  );
 }
};

export default defineConfig({
 server:{host:'0.0.0.0',port:3000,allowedHosts:true},
 define:{
  __APP_VERSION__:JSON.stringify(APP_VERSION),
  __APP_RELEASE_DATE__:JSON.stringify(APP_RELEASE_DATE),
  __APP_BUILD_ID__:JSON.stringify(APP_BUILD_ID)
 },
 plugins:[
  react(),
  tailwindcss(),
  versionMetadataPlugin,
  {
   name:'compact-offline-catalog',
   async writeBundle(options){
    const path=resolve(options.dir||'dist','inventory.json');
    await writeOfflineCatalog(options.dir||'dist',JSON.parse(await readFile(path,'utf8')));
   }
  },
  VitePWA({
   registerType:'autoUpdate',
   strategies:'injectManifest',
   srcDir:'src',
   filename:'sw.js',
   includeAssets:['icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'],
   manifest:{
    id:'/',
    scope:'/',
    name:'MotoPedia — The Motorcycle Heritage Archive',
    short_name:'MotoPedia',
    lang:'fr',
    description:'Encyclopédie historique et technique des motocyclettes depuis 1867, consultable hors ligne.',
    theme_color:'#080909',
    background_color:'#080909',
    display:'standalone',
    orientation:'any',
    start_url:'/',
    icons:[
     {src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
     {src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
     {src:'/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}
    ]
   },
   injectManifest:{
    maximumFileSizeToCacheInBytes:OFFLINE_CATALOG_MAX_BYTES,
    globPatterns:['**/*.{js,css,html,json,png,svg}'],
    globIgnores:['**/photo-inventory.json','**/version.json','inventory.json']
   }
  })
 ]
});
