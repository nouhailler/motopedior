import {useCallback,useEffect,useRef,useState} from 'react';

const LAST_CHECK_KEY='motopedia-last-update-check';
const AUTO_UPDATE_KEY='motopedia-auto-update-enabled';
const AUTO_CHECK_INTERVAL_MS=30*60*1000; // 30 minutes

const CURRENT_VERSION=typeof __APP_VERSION__!=='undefined'?__APP_VERSION__:'1.1.0';
const CURRENT_RELEASE_DATE=typeof __APP_RELEASE_DATE__!=='undefined'?__APP_RELEASE_DATE__:new Date().toISOString();
const CURRENT_BUILD_ID=typeof __APP_BUILD_ID__!=='undefined'?__APP_BUILD_ID__:CURRENT_VERSION;

function readStorage(key,fallback=null){
 try{
  const val=window.localStorage.getItem(key);
  return val!==null?val:fallback;
 }catch{
  return fallback;
 }
}

function writeStorage(key,value){
 try{
  window.localStorage.setItem(key,value);
 }catch{
  // ignore quota/private-mode errors
 }
}

function formatFRDate(iso){
 if(!iso)return 'Jamais vérifiée';
 const d=new Date(iso);
 if(Number.isNaN(d.getTime()))return 'Date inconnue';
 return new Intl.DateTimeFormat('fr-FR',{
  dateStyle:'long',
  timeStyle:'short'
 }).format(d);
}

export function useAppUpdater(){
 const [lastCheckedAt,setLastCheckedAt]=useState(()=>readStorage(LAST_CHECK_KEY,null));
 const [autoUpdateEnabled,setAutoUpdateEnabled]=useState(()=>readStorage(AUTO_UPDATE_KEY,'true')!=='false');
 const [status,setStatus]=useState('idle'); // idle | checking | up-to-date | update-available | updating | offline | error
 const [statusMessage,setStatusMessage]=useState('');
 const [remoteVersion,setRemoteVersion]=useState(null);
 const [swState,setSwState]=useState('unsupported');
 const [updateReadyToReload,setUpdateReadyToReload]=useState(false);

 const checkingRef=useRef(false);
 const autoUpdateRef=useRef(autoUpdateEnabled);

 useEffect(()=>{
  autoUpdateRef.current=autoUpdateEnabled;
  writeStorage(AUTO_UPDATE_KEY,autoUpdateEnabled?'true':'false');
 },[autoUpdateEnabled]);

 const applyWaitingWorker=useCallback(async registration=>{
  const waiting=registration?.waiting;
  if(waiting){
   waiting.postMessage({type:'SKIP_WAITING'});
   setUpdateReadyToReload(true);
   return true;
  }
  return false;
 },[]);

 const checkForUpdates=useCallback(async({silent=false}={})=>{
  if(checkingRef.current)return;
  if(typeof navigator!=='undefined'&&!navigator.onLine){
   if(!silent){
    setStatus('offline');
    setStatusMessage('Appareil hors ligne : impossible de contacter le serveur pour vérifier une nouvelle version.');
   }
   return;
  }

  checkingRef.current=true;
  if(!silent){
   setStatus('checking');
   setStatusMessage('Vérification en cours auprès du serveur…');
  }

  let hasNewVersion=false;
  let fetchedInfo=null;

  try{
   const res=await fetch(`/version.json?t=${Date.now()}`,{cache:'no-store'});
   if(res.ok){
    fetchedInfo=await res.json();
    setRemoteVersion(fetchedInfo);
    if(fetchedInfo?.buildId&&fetchedInfo.buildId!==CURRENT_BUILD_ID){
     hasNewVersion=true;
    }
   }

   if('serviceWorker' in navigator){
    const reg=await navigator.serviceWorker.getRegistration();
    if(reg){
     setSwState(reg.active?'active':reg.installing?'installing':reg.waiting?'waiting':'registered');
     try{
      await reg.update();
     }catch{
      // ignore update error on dev or transient network
     }
     if(reg.waiting||reg.installing){
      hasNewVersion=true;
      if(autoUpdateRef.current){
       await applyWaitingWorker(reg);
      }
     }
    }else{
     setSwState('none');
    }
   }

   const stamp=new Date().toISOString();
   setLastCheckedAt(stamp);
   writeStorage(LAST_CHECK_KEY,stamp);

   if(hasNewVersion){
    if(autoUpdateRef.current){
     setStatus('update-available');
     setUpdateReadyToReload(true);
     setStatusMessage(
      `Nouvelle version ${fetchedInfo?.version||''} détectée et préparée en arrière-plan. Rechargez pour l’activer.`.trim()
     );
    }else{
     setStatus('update-available');
     setStatusMessage(
      `Nouvelle version ${fetchedInfo?.version||''} disponible. Cliquez sur « Forcer la mise à jour » pour l’appliquer.`.trim()
     );
    }
   }else{
    setStatus('up-to-date');
    setStatusMessage(`Vous utilisez la dernière version disponible (v${CURRENT_VERSION}).`);
   }
  }catch{
   const stamp=new Date().toISOString();
   setLastCheckedAt(stamp);
   writeStorage(LAST_CHECK_KEY,stamp);
   setStatus('error');
   setStatusMessage('Impossible de vérifier les mises à jour pour le moment. Réessayez avec une connexion active.');
  }finally{
   checkingRef.current=false;
  }
 },[applyWaitingWorker]);

 const forceUpdate=useCallback(async()=>{
  if(typeof navigator!=='undefined'&&!navigator.onLine){
   setStatus('offline');
   setStatusMessage('Connexion requise pour forcer la mise à jour.');
   return;
  }

  setStatus('updating');
  setStatusMessage('Actualisation des fichiers de l’application en cours… Vos collections et fiches locales IndexedDB sont préservées.');

  try{
   // Clear browsing cache only — NEVER delete IndexedDB or pinned favorites cache (moto-pinned-v2)
   if('caches' in window){
    const keys=await caches.keys();
    await Promise.all(
     keys
      .filter(k=>k!=='moto-pinned-v2')
      .map(k=>caches.delete(k))
    );
   }

   if('serviceWorker' in navigator){
    const reg=await navigator.serviceWorker.getRegistration();
    if(reg){
     try{
      await reg.update();
     }catch{
      // continue reload even if update rejects
     }
     reg.waiting?.postMessage({type:'SKIP_WAITING'});
     reg.active?.postMessage({type:'CLEAR_BROWSING_CACHE'});
    }
   }

   const stamp=new Date().toISOString();
   setLastCheckedAt(stamp);
   writeStorage(LAST_CHECK_KEY,stamp);
  }finally{
   // Clean reload with short delay so status message is visible
   window.setTimeout(()=>{
    window.location.reload();
   },350);
  }
 },[]);

 const reloadNow=useCallback(()=>{
  window.location.reload();
 },[]);

 // Inspect SW state on mount
 useEffect(()=>{
  if(!('serviceWorker' in navigator)){
   setSwState('unsupported');
   return;
  }
  let active=true;
  navigator.serviceWorker.getRegistration().then(reg=>{
   if(!active)return;
   if(!reg){
    setSwState('none');
    return;
   }
   setSwState(reg.active?'active':reg.waiting?'waiting':reg.installing?'installing':'registered');
   reg.addEventListener('updatefound',()=>{
    const worker=reg.installing;
    if(!worker)return;
    worker.addEventListener('statechange',()=>{
     if(worker.state==='installed'&&navigator.serviceWorker.controller){
      setUpdateReadyToReload(true);
      setStatus('update-available');
      setStatusMessage('Une mise à jour a été installée en arrière-plan. Rechargez pour en profiter.');
     }
    });
   });
  }).catch(()=>{});

  return ()=>{
   active=false;
  };
 },[]);

 // Automatic background checks: startup + periodic interval + tab visibility + online recovery
 useEffect(()=>{
  if(!autoUpdateEnabled)return undefined;

  const startupTimer=window.setTimeout(()=>{
   checkForUpdates({silent:true});
  },4000);

  const intervalId=window.setInterval(()=>{
   if(navigator.onLine)checkForUpdates({silent:true});
  },AUTO_CHECK_INTERVAL_MS);

  const onVisible=()=>{
   if(document.visibilityState==='visible'&&navigator.onLine){
    checkForUpdates({silent:true});
   }
  };
  const onOnline=()=>{
   checkForUpdates({silent:true});
  };

  document.addEventListener('visibilitychange',onVisible);
  window.addEventListener('online',onOnline);

  return ()=>{
   window.clearTimeout(startupTimer);
   window.clearInterval(intervalId);
   document.removeEventListener('visibilitychange',onVisible);
   window.removeEventListener('online',onOnline);
  };
 },[autoUpdateEnabled,checkForUpdates]);

 return {
  version:CURRENT_VERSION,
  releaseDate:CURRENT_RELEASE_DATE,
  releaseDateFormatted:formatFRDate(CURRENT_RELEASE_DATE),
  buildId:CURRENT_BUILD_ID,
  lastCheckedAt,
  lastCheckedFormatted:formatFRDate(lastCheckedAt),
  autoUpdateEnabled,
  setAutoUpdateEnabled,
  status,
  statusMessage,
  remoteVersion,
  swState,
  updateReadyToReload,
  checkForUpdates,
  forceUpdate,
  reloadNow
 };
}
