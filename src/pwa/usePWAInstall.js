import {useCallback,useEffect,useState} from 'react';

function detectStandalone(){
 if(typeof window==='undefined')return false;
 return window.matchMedia?.('(display-mode: standalone)').matches||window.navigator.standalone===true;
}

function detectIOS(){
 if(typeof window==='undefined')return false;
 const ua=window.navigator.userAgent||'';
 const isIPadOS=navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 return /iPad|iPhone|iPod/.test(ua)||isIPadOS;
}

function detectMobile(){
 if(typeof window==='undefined')return false;
 return /Android|iPhone|iPad|iPod|Mobile/i.test(window.navigator.userAgent||'');
}

export function usePWAInstall(){
 const [deferredPrompt,setDeferredPrompt]=useState(null);
 const [isInstalled,setIsInstalled]=useState(detectStandalone);
 const [guideOpen,setGuideOpen]=useState(false);

 const isIOS=detectIOS();
 const isMobile=detectMobile();

 useEffect(()=>{
  const onBeforeInstall=e=>{
   e.preventDefault();
   setDeferredPrompt(e);
  };
  const onInstalled=()=>{
   setIsInstalled(true);
   setDeferredPrompt(null);
   setGuideOpen(false);
  };
  const mq=window.matchMedia?.('(display-mode: standalone)');
  const onDisplayChange=e=>{
   if(e.matches)setIsInstalled(true);
  };

  window.addEventListener('beforeinstallprompt',onBeforeInstall);
  window.addEventListener('appinstalled',onInstalled);
  mq?.addEventListener?.('change',onDisplayChange);

  return ()=>{
   window.removeEventListener('beforeinstallprompt',onBeforeInstall);
   window.removeEventListener('appinstalled',onInstalled);
   mq?.removeEventListener?.('change',onDisplayChange);
  };
 },[]);

 const triggerInstall=useCallback(async()=>{
  if(deferredPrompt){
   deferredPrompt.prompt();
   try{
    const choice=await deferredPrompt.userChoice;
    if(choice?.outcome==='accepted'){
     setIsInstalled(true);
    }
   }finally{
    setDeferredPrompt(null);
   }
   return 'prompted';
  }
  setGuideOpen(true);
  return 'guide';
 },[deferredPrompt]);

 const closeGuide=useCallback(()=>setGuideOpen(false),[]);

 return {
  canNativeInstall:Boolean(deferredPrompt),
  isInstalled,
  isIOS,
  isMobile,
  guideOpen,
  triggerInstall,
  closeGuide
 };
}
