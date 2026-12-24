import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {VitePWA} from 'vite-plugin-pwa';
import {OFFLINE_CATALOG_MAX_BYTES} from './scripts/offline-catalog-config.mjs';
import {writeOfflineCatalog} from './scripts/offline-catalog-build.mjs';
export default defineConfig({server:{host:'0.0.0.0',port:3000,allowedHosts:true},plugins:[react(),tailwindcss(),{name:'compact-offline-catalog',async writeBundle(options){const path=resolve(options.dir||'dist','inventory.json');await writeOfflineCatalog(options.dir||'dist',JSON.parse(await readFile(path,'utf8')));}},VitePWA({registerType:'autoUpdate',strategies:'injectManifest',srcDir:'src',filename:'sw.js',includeAssets:['icon.svg','icon-192.png','icon-512.png'],manifest:{name:'MotoPedia — Encyclopédie moto',short_name:'MotoPedia',lang:'fr',description:'Une histoire de passion, de 1867 à aujourd’hui.',theme_color:'#101110',background_color:'#101110',display:'standalone',start_url:'/',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]},injectManifest:{maximumFileSizeToCacheInBytes: OFFLINE_CATALOG_MAX_BYTES,globPatterns:['**/*.{js,css,html,json,png,svg}'],globIgnores:['**/photo-inventory.json','inventory.json']}})]});
