import React,{useEffect} from 'react';
import {
 CheckCircle2,
 Clock,
 Download,
 HelpCircle,
 Lightbulb,
 RefreshCw,
 Scale,
 ShieldCheck,
 WifiOff,
 X
} from 'lucide-react';
import {BrandEmblem} from './BrandLogo.jsx';
import {HelpTooltip,useHelp} from './HelpTooltip.jsx';

export function SystemSettingsModal({
 open,
 onClose,
 updater,
 pwaInstall,
 catalogCount,
 onOpenLegal
}){
 const {tooltipsEnabled,setTooltipsEnabled,resetGuides,dismissedGuides}=useHelp();

 useEffect(()=>{
  if(!open)return undefined;
  const onKey=e=>{
   if(e.key==='Escape')onClose();
  };
  window.addEventListener('keydown',onKey);
  return ()=>window.removeEventListener('keydown',onKey);
 },[open,onClose]);

 if(!open)return null;

 const isBusy=updater.status==='checking'||updater.status==='updating';

 return (
  <div className="modal-backdrop sys-modal-backdrop" role="dialog" aria-modal="true" aria-label="Paramètres système MotoPedia" onClick={onClose}>
   <div className="sys-modal sys-modal-wide" onClick={e=>e.stopPropagation()}>
    <header className="sys-modal-head">
     <div className="sys-modal-title">
      <BrandEmblem size={32}/>
      <div>
       <p className="eyebrow" style={{margin:0}}>Maintenance &amp; préférences</p>
       <h2>Paramètres système</h2>
      </div>
     </div>
     <button type="button" className="icon-btn sys-close-btn" aria-label="Fermer les paramètres système" onClick={onClose}>
      <X size={18}/>
     </button>
    </header>

    <div className="sys-modal-body">
     <section className="sys-section" aria-label="Informations sur la version">
      <h3>
       Informations de version
       <HelpTooltip text="Indique la version exacte compilée sur votre appareil, sa date de publication et la date de la dernière interrogation du serveur."/>
      </h3>
      <dl className="sys-meta-grid">
       <div>
        <dt>Version installée</dt>
        <dd className="tabular-nums">v{updater.version}</dd>
       </div>
       <div>
        <dt>Date de sortie</dt>
        <dd>{updater.releaseDateFormatted}</dd>
       </div>
       <div>
        <dt>Dernière vérification</dt>
        <dd>{updater.lastCheckedFormatted}</dd>
       </div>
       <div>
        <dt>Fonds catalogué</dt>
        <dd className="tabular-nums">{catalogCount} fiches locales</dd>
       </div>
      </dl>
     </section>

     <section className="sys-section" aria-label="Gestion des mises à jour">
      <h3>
       Mises à jour de l’application
       <HelpTooltip text="Le mode automatique vérifie régulièrement la présence d’une nouvelle version en arrière-plan (au démarrage, au retour sur l’onglet et toutes les 30 minutes) et l’installe sans perdre vos favoris."/>
      </h3>

      <label className="sys-toggle-row">
       <div>
        <strong>Mises à jour automatiques en arrière-plan</strong>
        <small>Vérifie régulièrement les nouvelles versions et prépare leur installation automatiquement.</small>
       </div>
       <input
        type="checkbox"
        checked={updater.autoUpdateEnabled}
        onChange={e=>updater.setAutoUpdateEnabled(e.target.checked)}
        aria-label="Activer les mises à jour automatiques en arrière-plan"
       />
      </label>

      {updater.statusMessage&&(
       <div className={`sys-status-box is-${updater.status}`} role="status" aria-live="polite">
        {updater.status==='offline'?(
         <WifiOff size={16} aria-hidden="true"/>
        ):updater.status==='up-to-date'?(
         <CheckCircle2 size={16} aria-hidden="true"/>
        ):isBusy?(
         <RefreshCw size={16} className="mp-spin" aria-hidden="true"/>
        ):(
         <Clock size={16} aria-hidden="true"/>
        )}
        <span>{updater.statusMessage}</span>
       </div>
      )}

      <div className="sys-actions-row">
       <button
        type="button"
        className="btn-secondary"
        disabled={isBusy}
        onClick={()=>updater.checkForUpdates({silent:false})}
       >
        <RefreshCw size={15} className={updater.status==='checking'?'mp-spin':''} aria-hidden="true"/>
        <span>Vérifier les mises à jour</span>
       </button>
       <button
        type="button"
        className="btn-primary"
        disabled={isBusy}
        onClick={updater.forceUpdate}
       >
        <Download size={15} aria-hidden="true"/>
        <span>Forcer la mise à jour</span>
       </button>
       {updater.updateReadyToReload&&(
        <button type="button" className="btn-primary" onClick={updater.reloadNow}>
         Recharger maintenant
        </button>
       )}
      </div>

      <p className="sys-note">
       <ShieldCheck size={14} aria-hidden="true"/>
       <span>
        « Forcer la mise à jour » vide le cache de navigation et récupère la dernière version. Vos collections, favoris, notes et modifications locales enregistrés dans IndexedDB restent préservés.
       </span>
      </p>
     </section>

     <section className="sys-section" aria-label="Aide et guides contextuels">
      <h3>
       Aide pour les utilisateurs novices
       <HelpTooltip text="Activez ou masquez les icônes « ? » sur chaque champ et réaffichez les bandeaux explicatifs que vous avez fermés."/>
      </h3>

      <label className="sys-toggle-row">
       <div>
        <strong>Afficher les infobulles contextuelles (?)</strong>
        <small>Des explications courtes apparaissent au survol, au focus clavier ou au toucher.</small>
       </div>
       <input
        type="checkbox"
        checked={tooltipsEnabled}
        onChange={e=>setTooltipsEnabled(e.target.checked)}
        aria-label="Afficher les infobulles contextuelles"
       />
      </label>

      <div className="sys-actions-row">
       <button
        type="button"
        className="btn-secondary"
        onClick={resetGuides}
       >
        <Lightbulb size={15} aria-hidden="true"/>
        <span>Réafficher les guides d’écran {dismissedGuides.length>0?`(${dismissedGuides.length})`:''}</span>
       </button>
       <button
        type="button"
        className="btn-secondary"
        onClick={()=>{onClose();onOpenLegal();}}
       >
        <Scale size={15} aria-hidden="true"/>
        <span>Mentions légales &amp; accueil</span>
       </button>
      </div>
     </section>

     {!pwaInstall.isInstalled&&(
      <section className="sys-section" aria-label="Installer sur cet appareil">
       <h3>
        Installation sur mobile ou ordinateur
        <HelpTooltip text="Permet d’ajouter MotoPedia à l’écran d’accueil ou au bureau pour un lancement rapide et une lecture hors ligne."/>
       </h3>
       <button
        type="button"
        className="btn-primary"
        onClick={()=>{onClose();pwaInstall.triggerInstall();}}
       >
        <Download size={15} aria-hidden="true"/>
        <span>Installer l’application</span>
       </button>
      </section>
     )}
    </div>

    <footer className="sys-modal-foot">
     <span className="sys-foot-meta">
      <HelpCircle size={13} aria-hidden="true"/> Service worker : {updater.swState==='active'?'actif':updater.swState==='none'?'mode aperçu (build prod requis)':updater.swState}
     </span>
     <button type="button" className="btn-secondary" onClick={onClose}>Fermer</button>
    </footer>
   </div>
  </div>
 );
}
