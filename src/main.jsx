import React,{useCallback,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RefreshCw,WifiOff} from 'lucide-react';
import {dbPromise} from './history/storage.js';
import {HistoryProvider,useHistory,galleryVehicle} from './history/context.jsx';
import {HistoryWorkspace} from './history/Workspace.jsx';
import {isApproved,retainPhotos,pruneRetainedPhotos} from './photos.jsx';
import {Header} from './components/Header.jsx';
import {HomeView} from './components/HomeView.jsx';
import {CatalogueView,CATEGORIES} from './components/CatalogueView.jsx';
import {VehicleModal} from './components/VehicleModal.jsx';
import {NoticeToast} from './components/ui.jsx';
import {BrandLogo} from './components/BrandLogo.jsx';
import {HelpProvider} from './components/HelpTooltip.jsx';
import {HamburgerMenu} from './components/HamburgerMenu.jsx';
import {SystemSettingsModal} from './components/SystemSettingsModal.jsx';
import {LegalOnboardingModal,ONBOARDING_STORAGE_KEY} from './components/LegalOnboardingModal.jsx';
import {PWAInstallButton,PWAInstallGuideModal} from './components/PWAInstallModal.jsx';
import {usePWAInstall} from './pwa/usePWAInstall.js';
import {useAppUpdater} from './pwa/useAppUpdater.js';
import './style.css';
import './history/history.css';

const db=dbPromise;
const readCollections=async()=>(await db).get('state','collections');
const initialCollections={'Mes favoris':[],'À tester':[],'Ma prochaine moto':[]};

function readInitialTheme(){
 try{
  const saved=localStorage.getItem('motopedia-theme');
  if(saved==='ivory'||saved==='noir')return saved;
 }catch{}
 return 'noir';
}

function readOnboardingAccepted(){
 try{
  return localStorage.getItem(ONBOARDING_STORAGE_KEY)==='true';
 }catch{
  return false;
 }
}

function App(){
 const historical=useHistory();
 const [theme,setTheme]=useState(readInitialTheme);
 const [historyTab,setHistoryTab]=useState('Inventaire');
 const [data,setData]=useState([]);
 const [hydrated,setHydrated]=useState(false);
 const [page,setPage]=useState('Découvrir');
 const [viewMode,setViewMode]=useState('grid');
 const [cat,setCat]=useState(CATEGORIES[0]);
 const [query,setQuery]=useState('');
 const [brand,setBrand]=useState('');
 const [country,setCountry]=useState('');
 const [era,setEra]=useState('');
 const [statusFilter,setStatusFilter]=useState('');
 const [sortBy,setSortBy]=useState('curated');
 const [chronologyPeriod,setChronologyPeriod]=useState('all');
 const [selectedMakerId,setSelectedMakerId]=useState(null);
 const [modal,setModal]=useState(null);
 const [collections,setCollections]=useState(initialCollections);
 const [collection,setCollection]=useState('Mes favoris');
 const [modalList,setModalList]=useState([]);
 const [notice,setNotice]=useState('');
 const [online,setOnline]=useState(navigator.onLine);
 const [recent,setRecent]=useState([]);
 const [photoCatalog,setPhotoCatalog]=useState(null);
 const [menuOpen,setMenuOpen]=useState(false);
 const [settingsOpen,setSettingsOpen]=useState(false);
 const [onboardingAccepted,setOnboardingAccepted]=useState(readOnboardingAccepted);
 const [legalModalOpen,setLegalModalOpen]=useState(()=>!readOnboardingAccepted());
 const searchInputRef=useRef(null);
 const pwaInstall=usePWAInstall();
 const updater=useAppUpdater();

 useEffect(()=>{
  const root=document.documentElement;
  if(theme==='ivory'){
   root.dataset.theme='ivory';
   root.classList.remove('dark');
  }else{
   root.dataset.theme='noir';
   root.classList.add('dark');
  }
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute('content',theme==='ivory'?'#f5f0e5':'#080909');
  try{localStorage.setItem('motopedia-theme',theme);}catch{}
 },[theme]);

 useEffect(()=>{
  const controller=new AbortController();
  fetch('/motos.json',{signal:controller.signal})
   .then(response=>response.ok?response.json():[])
   .then(rows=>setPhotoCatalog(new Map(rows.map(row=>[String(row.id),row]))))
   .catch(()=>{if(!controller.signal.aborted)setPhotoCatalog(new Map());});
  return ()=>controller.abort();
 },[]);

 useEffect(()=>{
  if(!historical.inventory||!photoCatalog)return;
  setData(historical.inventory.vehicles.map(vehicle=>{
   const bike=galleryVehicle(vehicle,historical.inventory);
   const editorial=photoCatalog.get(String(vehicle.id));
   if(isApproved(bike.photo)||!isApproved(editorial?.photo))return bike;
   const {photo,gallery,image,photoStatus,photoStatusNote}=editorial;
   return {...bike,photo,gallery,image,photoStatus,photoStatusNote};
  }));
 },[historical.inventory,photoCatalog]);

 useEffect(()=>{
  const refresh=()=>Promise.all([readCollections(),db.then(d=>d.get('state','recent'))])
   .then(([c,r])=>{
    if(c)setCollections({...initialCollections,...c});
    if(r)setRecent(r);
   })
   .catch(()=>{});
  const warning=e=>setNotice(e.detail);
  window.addEventListener('motopedia-collections-updated',refresh);
  window.addEventListener('motopedia-storage-warning',warning);
  return ()=>{
   window.removeEventListener('motopedia-collections-updated',refresh);
   window.removeEventListener('motopedia-storage-warning',warning);
  };
 },[]);

 useEffect(()=>{
  document.body.style.overflow=modal?'hidden':'';
  return ()=>{document.body.style.overflow='';};
 },[modal]);

 useEffect(()=>{
  Promise.all([readCollections(),db.then(d=>d.get('state','recent'))])
   .then(([c,r])=>{
    if(c)setCollections({...initialCollections,...c});
    if(r)setRecent(r);
    setHydrated(true);
   })
   .catch(()=>{
    setHydrated(true);
    setNotice('Le stockage local est indisponible.');
   });
  const onConnectivity=()=>setOnline(navigator.onLine);
  window.addEventListener('online',onConnectivity);
  window.addEventListener('offline',onConnectivity);
  return ()=>{
   window.removeEventListener('online',onConnectivity);
   window.removeEventListener('offline',onConnectivity);
  };
 },[]);

 useEffect(()=>{
  if(!notice)return;
  const t=setTimeout(()=>setNotice(''),3500);
  return ()=>clearTimeout(t);
 },[notice]);

 const saveCollections=useCallback(async next=>{
  setCollections(next);
  try{
   await(await db).put('state',next,'collections');
  }catch{
   setNotice('Impossible d’enregistrer sur cet appareil.');
  }
 },[]);

 const toggleInCollection=useCallback((m,name='Mes favoris')=>{
  const exists=collections[name]?.includes(m.id);
  saveCollections({
   ...collections,
   [name]:exists?collections[name].filter(x=>x!==m.id):[...(collections[name]||[]),m.id]
  });
  setNotice(exists?`Moto retirée de « ${name} »`:`Moto ajoutée à « ${name} »`);
  if(!exists){
   retainPhotos(m)
    .then(ok=>{if(ok===false)setNotice('Espace insuffisant : photo non conservée hors ligne.');})
    .catch(()=>setNotice('Photo non téléchargée : reconnectez-vous pour la conserver.'));
  }
 },[collections,saveCollections]);

 const openVehicle=useCallback(m=>{
  if(!m)return;
  retainPhotos(m).catch(()=>{});
  setModal(m);
  setRecent(prev=>{
   const next=[m.id,...prev.filter(x=>x!==m.id)].slice(0,20);
   db.then(d=>d.put('state',next,'recent')).catch(()=>{});
   return next;
  });
 },[]);

 const openVehicleById=useCallback(id=>{
  const resolvedId=historical.inventory?.redirects?.[id]||id;
  const found=data.find(x=>x.id===resolvedId);
  if(found)openVehicle(found);
 },[data,historical.inventory,openVehicle]);

 useEffect(()=>{
  const openFromHash=()=>{
   const id=location.hash.split('moto=')[1];
   if(id&&data.length)openVehicleById(id);
  };
  openFromHash();
  window.addEventListener('hashchange',openFromHash);
  return ()=>window.removeEventListener('hashchange',openFromHash);
 },[data,openVehicleById]);

 useEffect(()=>{
  if(!data.length||!hydrated)return;
  let cancelled=false;
  const ids=[...new Set([...Object.values(collections).flat(),...recent])];
  (async()=>{
   await pruneRetainedPhotos(data,ids);
   if(online){
    for(const m of data.filter(item=>ids.includes(item.id))){
     if(cancelled)return;
     await retainPhotos(m).catch(()=>{});
    }
   }
  })().catch(()=>{});
  return ()=>{cancelled=true;};
 },[data,collections,recent,hydrated,online]);

 const shareVehicle=async m=>{
  try{
   const url=`${location.origin}/#moto=${m.id}`;
   if(navigator.share)await navigator.share({title:`${m.brand} ${m.model}`,url});
   else{
    await navigator.clipboard.writeText(url);
    setNotice('Lien copié dans le presse-papiers');
   }
  }catch{}
 };

 const handleNavigate=nextPage=>{
  setPage(nextPage);
  if(nextPage==='Encyclopédie'){
   setViewMode('grid');
  }
  window.scrollTo({top:0,behavior:'smooth'});
 };

 const handleQuickSearch=()=>{
  setPage('Encyclopédie');
  setViewMode('grid');
  setTimeout(()=>searchInputRef.current?.focus(),60);
 };

 const handleCreateCollection=name=>{
  if(!collections[name]){
   saveCollections({...collections,[name]:[]});
   setCollection(name);
   setNotice(`Collection « ${name} » créée`);
  }else{
   setCollection(name);
  }
 };

 const stepModal=delta=>{
  const sourceList=modalList.length?modalList:data;
  if(!sourceList.length||!modal)return;
  const idx=sourceList.findIndex(x=>x.id===modal.id);
  const nextIdx=idx<0?0:(idx+delta+sourceList.length)%sourceList.length;
  openVehicle(sourceList[nextIdx]);
 };

 const handleAcceptOnboarding=()=>{
  try{localStorage.setItem(ONBOARDING_STORAGE_KEY,'true');}catch{}
  setOnboardingAccepted(true);
  setLegalModalOpen(false);
 };

 const favorites=collections['Mes favoris']||[];

 return (
  <>
   <Header
    page={page}
    favoritesCount={favorites.length}
    theme={theme}
    onToggleTheme={()=>setTheme(t=>t==='noir'?'ivory':'noir')}
    onNavigate={handleNavigate}
    onQuickSearch={handleQuickSearch}
    onOpenMenu={()=>setMenuOpen(true)}
    hasUpdate={updater.updateReadyToReload}
    isInstalled={pwaInstall.isInstalled}
    onInstall={pwaInstall.triggerInstall}
   />
   {updater.updateReadyToReload&&(
    <div className="update-banner" role="status" aria-live="polite">
     <RefreshCw size={14} aria-hidden="true"/>
     <span>Une nouvelle version de MotoPedia a été préparée en arrière-plan.</span>
     <button type="button" onClick={updater.reloadNow}>Recharger</button>
    </div>
   )}
   {!online&&(
    <div className="offline">
     <WifiOff size={14} aria-hidden="true"/> Vous êtes hors ligne · Votre garage et l’inventaire restent accessibles
    </div>
   )}
   <main>
    {page==='Inventaire'?(
     <HistoryWorkspace
      key={historyTab}
      initialTab={historyTab}
      onOpen={id=>openVehicleById(id)}
     />
    ):(
     <>
      {page==='Découvrir'?(
       <HomeView
        data={data}
        inventory={historical.inventory}
        recent={recent}
        favorites={favorites}
        onToggleFavorite={m=>toggleInCollection(m,'Mes favoris')}
        onOpenVehicle={openVehicle}
        onSearchSubmit={q=>{
         setQuery(q);
         setPage('Encyclopédie');
         setViewMode('grid');
         window.scrollTo({top:0,behavior:'smooth'});
        }}
        onNavigateEncyclopedia={mode=>{
         setPage('Encyclopédie');
         setViewMode(mode||'grid');
         window.scrollTo({top:0,behavior:'smooth'});
        }}
        onOpenChronology={()=>{
         setChronologyPeriod('all');
         setPage('Encyclopédie');
         setViewMode('chronology');
         window.scrollTo({top:0,behavior:'smooth'});
        }}
        onOpenManufacturers={makerId=>{
         setSelectedMakerId(makerId||null);
         setPage('Encyclopédie');
         setViewMode('manufacturers');
         window.scrollTo({top:0,behavior:'smooth'});
        }}
        onOpenInventory={()=>{
         setHistoryTab('Inventaire');
         setPage('Inventaire');
         window.scrollTo({top:0,behavior:'smooth'});
        }}
        onSelectPeriod={periodId=>{
         setChronologyPeriod(periodId);
         setPage('Encyclopédie');
         setViewMode('chronology');
         window.scrollTo({top:0,behavior:'smooth'});
        }}
       />
      ):(
       <CatalogueView
        page={page}
        data={data}
        inventory={historical.inventory}
        collections={collections}
        recent={recent}
        viewMode={viewMode}
        setViewMode={setViewMode}
        cat={cat}
        setCat={setCat}
        query={query}
        setQuery={setQuery}
        brand={brand}
        setBrand={setBrand}
        country={country}
        setCountry={setCountry}
        era={era}
        setEra={setEra}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        collection={collection}
        setCollection={setCollection}
        selectedMakerId={selectedMakerId}
        setSelectedMakerId={setSelectedMakerId}
        chronologyPeriod={chronologyPeriod}
        searchInputRef={searchInputRef}
        onOpenVehicle={openVehicle}
        onToggleFavorite={m=>toggleInCollection(m,'Mes favoris')}
        onCreateCollection={handleCreateCollection}
        onNavigateDiscover={()=>{
         setPage('Encyclopédie');
         setViewMode('grid');
         window.scrollTo({top:0,behavior:'smooth'});
        }}
        onOpenInventoryMakers={()=>{
         setHistoryTab('Constructeurs');
         setPage('Inventaire');
         window.scrollTo({top:0,behavior:'smooth'});
        }}
        onResultsChange={setModalList}
       />
      )}

      <footer className="mp-footer">
       <a className="logo" href="#top" onClick={e=>{e.preventDefault();handleNavigate('Découvrir');}}>
        <BrandLogo size={22}/>
       </a>
       <span>THE MOTORCYCLE HERITAGE ARCHIVE · 1867–{new Date().getFullYear()}</span>
       <span>Inventaire documenté · {data.length} machines · v{updater.version}</span>
       <PWAInstallButton
        isInstalled={pwaInstall.isInstalled}
        onInstall={pwaInstall.triggerInstall}
        compact
       />
       <button type="button" className="inventory-link" onClick={()=>setSettingsOpen(true)}>
        Paramètres système
       </button>
       <button type="button" className="inventory-link" onClick={()=>setLegalModalOpen(true)}>
        Mentions légales
       </button>
       <a className="inventory-link" href="/photo-inventory.json" target="_blank" rel="noreferrer">
        Inventaire des photos ↗
       </a>
       <span>© {new Date().getFullYear()} MotoPedia</span>
      </footer>
     </>
    )}
   </main>

   <HamburgerMenu
    open={menuOpen}
    onClose={()=>setMenuOpen(false)}
    page={page}
    viewMode={viewMode}
    collections={collections}
    recentCount={recent.length}
    theme={theme}
    onToggleTheme={()=>setTheme(t=>t==='noir'?'ivory':'noir')}
    onNavigate={handleNavigate}
    onNavigateCatalogue={mode=>{
     setPage('Encyclopédie');
     setViewMode(mode);
     window.scrollTo({top:0,behavior:'smooth'});
    }}
    onNavigateInventoryTab={tab=>{
     setHistoryTab(tab);
     setPage('Inventaire');
     window.scrollTo({top:0,behavior:'smooth'});
    }}
    onOpenCollection={name=>{
     setCollection(name);
     setPage('Collections');
     window.scrollTo({top:0,behavior:'smooth'});
    }}
    onOpenSettings={()=>setSettingsOpen(true)}
    onOpenLegal={()=>setLegalModalOpen(true)}
    updater={updater}
    pwaInstall={pwaInstall}
   />

   <SystemSettingsModal
    open={settingsOpen}
    onClose={()=>setSettingsOpen(false)}
    updater={updater}
    pwaInstall={pwaInstall}
    catalogCount={data.length}
    onOpenLegal={()=>setLegalModalOpen(true)}
   />

   <LegalOnboardingModal
    open={legalModalOpen}
    isFirstVisit={!onboardingAccepted}
    onAccept={handleAcceptOnboarding}
    onClose={()=>setLegalModalOpen(false)}
    isInstalled={pwaInstall.isInstalled}
    onInstall={pwaInstall.triggerInstall}
   />

   <PWAInstallGuideModal
    open={pwaInstall.guideOpen}
    isIOS={pwaInstall.isIOS}
    isMobile={pwaInstall.isMobile}
    onClose={pwaInstall.closeGuide}
   />

   <VehicleModal
    vehicle={modal}
    collections={collections}
    onClose={()=>setModal(null)}
    onToggleFavorite={m=>toggleInCollection(m,'Mes favoris')}
    onAddToCollection={(m,col)=>toggleInCollection(m,col)}
    onShare={shareVehicle}
    onOpenDocumentation={()=>{
     if(modal){
      historical.setSelectedId(modal.id);
      setHistoryTab('Documentation');
      setPage('Inventaire');
      setModal(null);
     }
    }}
    onSelectVehicleId={openVehicleById}
    onStep={stepModal}
   />
   <NoticeToast notice={notice}/>
  </>
 );
}

createRoot(document.getElementById('root')).render(
 <HelpProvider>
  <HistoryProvider>
   <App/>
  </HistoryProvider>
 </HelpProvider>
);
