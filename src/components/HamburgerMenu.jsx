import React,{useEffect,useRef} from 'react';
import {
 BookOpen,
 Bookmark,
 ChartNoAxesColumn,
 Clock,
 Compass,
 Download,
 Factory,
 FileText,
 Grid2X2,
 HelpCircle,
 Layers,
 Lightbulb,
 Moon,
 RefreshCw,
 Scale,
 Settings,
 Sun,
 X
} from 'lucide-react';
import {BrandLogo} from './BrandLogo.jsx';
import {useHelp} from './HelpTooltip.jsx';

export function HamburgerMenu({
 open,
 onClose,
 page,
 viewMode,
 collections,
 recentCount,
 theme,
 onToggleTheme,
 onNavigate,
 onNavigateCatalogue,
 onNavigateInventoryTab,
 onOpenCollection,
 onOpenSettings,
 onOpenLegal,
 updater,
 pwaInstall
}){
 const closeBtnRef=useRef(null);
 const {tooltipsEnabled,setTooltipsEnabled,resetGuides}=useHelp();
 const isIvory=theme==='ivory';

 useEffect(()=>{
  if(!open)return undefined;
  closeBtnRef.current?.focus();
  const prevOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  const onKey=e=>{
   if(e.key==='Escape')onClose();
  };
  window.addEventListener('keydown',onKey);
  return ()=>{
   document.body.style.overflow=prevOverflow;
   window.removeEventListener('keydown',onKey);
  };
 },[open,onClose]);

 if(!open)return null;

 const run=fn=>{
  onClose();
  fn();
 };

 return (
  <div className="drawer-backdrop" role="presentation" onClick={onClose}>
   <aside
    className="hamburger-drawer"
    role="dialog"
    aria-modal="true"
    aria-label="Menu principal MotoPedia"
    onClick={e=>e.stopPropagation()}
   >
    <div className="drawer-head">
     <BrandLogo size={30} showTagline/>
     <button
      ref={closeBtnRef}
      type="button"
      className="icon-btn sys-close-btn"
      aria-label="Fermer le menu"
      onClick={onClose}
     >
      <X size={19}/>
     </button>
    </div>

    <div className="drawer-scroll">
     <section className="drawer-group">
      <h3>Explorer le catalogue</h3>
      <button
       type="button"
       className={page==='Découvrir'?'is-active':''}
       onClick={()=>run(()=>onNavigate('Découvrir'))}
      >
       <Compass size={17} aria-hidden="true"/>
       <span>Accueil éditorial</span>
      </button>
      <button
       type="button"
       className={page==='Encyclopédie'&&viewMode==='grid'?'is-active':''}
       onClick={()=>run(()=>onNavigateCatalogue('grid'))}
      >
       <Grid2X2 size={17} aria-hidden="true"/>
       <span>Galerie photographique</span>
      </button>
      <button
       type="button"
       className={page==='Encyclopédie'&&viewMode==='discovery'?'is-active':''}
       onClick={()=>run(()=>onNavigateCatalogue('discovery'))}
      >
       <Layers size={17} aria-hidden="true"/>
       <span>Mode Découverte</span>
      </button>
      <button
       type="button"
       className={page==='Encyclopédie'&&viewMode==='chronology'?'is-active':''}
       onClick={()=>run(()=>onNavigateCatalogue('chronology'))}
      >
       <Clock size={17} aria-hidden="true"/>
       <span>Chronologie (1867–1958)</span>
      </button>
      <button
       type="button"
       className={page==='Encyclopédie'&&viewMode==='manufacturers'?'is-active':''}
       onClick={()=>run(()=>onNavigateCatalogue('manufacturers'))}
      >
       <Factory size={17} aria-hidden="true"/>
       <span>Annuaire des constructeurs</span>
      </button>
     </section>

     <section className="drawer-group">
      <h3>Collections personnelles</h3>
      {Object.keys(collections).map(name=>(
       <button key={name} type="button" onClick={()=>run(()=>onOpenCollection(name))}>
        <Bookmark size={17} aria-hidden="true"/>
        <span>{name}</span>
        <small className="drawer-count">{collections[name]?.length||0}</small>
       </button>
      ))}
      <button type="button" onClick={()=>run(()=>onOpenCollection('Récemment consultées'))}>
       <Clock size={17} aria-hidden="true"/>
       <span>Récemment consultées</span>
       <small className="drawer-count">{recentCount}</small>
      </button>
     </section>

     <section className="drawer-group">
      <h3>Fonds documentaire</h3>
      <button
       type="button"
       className={page==='Inventaire'?'is-active':''}
       onClick={()=>run(()=>onNavigateInventoryTab('Inventaire'))}
      >
       <FileText size={17} aria-hidden="true"/>
       <span>Inventaire historique</span>
      </button>
      <button type="button" onClick={()=>run(()=>onNavigateInventoryTab('Documentation'))}>
       <BookOpen size={17} aria-hidden="true"/>
       <span>Documentation &amp; sources</span>
      </button>
      <button type="button" onClick={()=>run(()=>onNavigateInventoryTab('Constructeurs'))}>
       <Factory size={17} aria-hidden="true"/>
       <span>Registre des constructeurs</span>
      </button>
      <button type="button" onClick={()=>run(()=>onNavigateInventoryTab('Tableau de bord'))}>
       <ChartNoAxesColumn size={17} aria-hidden="true"/>
       <span>Tableau de bord &amp; export</span>
      </button>
     </section>

     <section className="drawer-group">
      <h3>Système, aide &amp; installation</h3>
      <button type="button" onClick={()=>run(onOpenSettings)}>
       <Settings size={17} aria-hidden="true"/>
       <span>Paramètres système</span>
       {updater?.updateReadyToReload&&<small className="drawer-dot" aria-label="Mise à jour prête">MAJ</small>}
      </button>
      <button type="button" onClick={onToggleTheme}>
       {isIvory?<Moon size={17} aria-hidden="true"/>:<Sun size={17} aria-hidden="true"/>}
       <span>Thème : {isIvory?'Ivoire d’Archive':'Noir Musée'}</span>
      </button>
      <button type="button" onClick={()=>setTooltipsEnabled(v=>!v)}>
       <HelpCircle size={17} aria-hidden="true"/>
       <span>Infobulles : {tooltipsEnabled?'activées':'masquées'}</span>
      </button>
      <button type="button" onClick={()=>run(()=>resetGuides())}>
       <Lightbulb size={17} aria-hidden="true"/>
       <span>Réafficher les guides d’écran</span>
      </button>
      <button type="button" onClick={()=>run(onOpenLegal)}>
       <Scale size={17} aria-hidden="true"/>
       <span>Accueil &amp; mentions légales</span>
      </button>
      {!pwaInstall?.isInstalled&&(
       <button
        type="button"
        className="drawer-install-cta"
        onClick={()=>run(()=>pwaInstall.triggerInstall())}
       >
        <Download size={17} aria-hidden="true"/>
        <span>Installer l’application</span>
       </button>
      )}
     </section>
    </div>

    <div className="drawer-foot">
     <span>Version {updater?.version}</span>
     <button type="button" className="drawer-mini-link" onClick={()=>run(onOpenSettings)}>
      <RefreshCw size={12} aria-hidden="true"/> Mises à jour
     </button>
    </div>
   </aside>
  </div>
 );
}
