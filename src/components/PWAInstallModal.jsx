import React,{useEffect} from 'react';
import {Download,MoreVertical,PlusSquare,Share,Smartphone,X} from 'lucide-react';
import {BrandEmblem} from './BrandLogo.jsx';

export function PWAInstallButton({
 isInstalled,
 onInstall,
 variant='secondary',
 label='Installer l’application',
 className='',
 compact=false
}){
 if(isInstalled)return null;
 return (
  <button
   type="button"
   className={`pwa-install-btn ${variant==='primary'?'btn-primary':'btn-secondary'} ${compact?'is-compact':''} ${className}`.trim()}
   onClick={onInstall}
   aria-label={label}
   title="Ajouter MotoPedia à l’écran d’accueil de votre mobile ou ordinateur"
  >
   <Download size={15} aria-hidden="true"/>
   <span>{label}</span>
  </button>
 );
}

export function PWAInstallGuideModal({open,isIOS,isMobile,onClose}){
 useEffect(()=>{
  if(!open)return undefined;
  const onKey=e=>{
   if(e.key==='Escape')onClose();
  };
  window.addEventListener('keydown',onKey);
  return ()=>window.removeEventListener('keydown',onKey);
 },[open,onClose]);

 if(!open)return null;

 return (
  <div className="modal-backdrop sys-modal-backdrop" role="dialog" aria-modal="true" aria-label="Installer MotoPedia" onClick={onClose}>
   <div className="sys-modal" onClick={e=>e.stopPropagation()}>
    <header className="sys-modal-head">
     <div className="sys-modal-title">
      <BrandEmblem size={30}/>
      <div>
       <p className="eyebrow" style={{margin:0}}>Application hors ligne</p>
       <h2>Installer MotoPedia</h2>
      </div>
     </div>
     <button type="button" className="icon-btn sys-close-btn" aria-label="Fermer les instructions d’installation" onClick={onClose}>
      <X size={18}/>
     </button>
    </header>

    <div className="sys-modal-body">
     <p className="sys-intro">
      Ajoutez MotoPedia sur votre écran d’accueil pour l’ouvrir en plein écran comme une application native, même sans connexion Internet.
     </p>

     {isIOS?(
      <ol className="install-steps">
       <li>
        <Share size={18} aria-hidden="true"/>
        <div>
         <strong>1. Ouvrez le menu Partager</strong>
         <span>Dans Safari, appuyez sur l’icône de partage en bas (iPhone) ou en haut (iPad) de l’écran.</span>
        </div>
       </li>
       <li>
        <PlusSquare size={18} aria-hidden="true"/>
        <div>
         <strong>2. Choisissez « Sur l’écran d’accueil »</strong>
         <span>Faites défiler la liste jusqu’à trouver l’option « Sur l’écran d’accueil ».</span>
        </div>
       </li>
       <li>
        <Smartphone size={18} aria-hidden="true"/>
        <div>
         <strong>3. Validez en appuyant sur « Ajouter »</strong>
         <span>L’icône MotoPedia apparaît sur votre écran d’accueil et s’ouvre sans barre de navigateur.</span>
        </div>
       </li>
      </ol>
     ):isMobile?(
      <ol className="install-steps">
       <li>
        <MoreVertical size={18} aria-hidden="true"/>
        <div>
         <strong>1. Ouvrez le menu du navigateur</strong>
         <span>Appuyez sur les trois points en haut à droite de Chrome, Edge ou Samsung Internet.</span>
        </div>
       </li>
       <li>
        <Download size={18} aria-hidden="true"/>
        <div>
         <strong>2. Sélectionnez « Installer l’application »</strong>
         <span>Selon votre navigateur, l’option peut s’appeler « Ajouter à l’écran d’accueil ».</span>
        </div>
       </li>
       <li>
        <Smartphone size={18} aria-hidden="true"/>
        <div>
         <strong>3. Confirmez l’installation</strong>
         <span>MotoPedia s’installe instantanément et conserve vos collections en local.</span>
        </div>
       </li>
      </ol>
     ):(
      <ol className="install-steps">
       <li>
        <Download size={18} aria-hidden="true"/>
        <div>
         <strong>1. Repérez l’icône d’installation dans la barre d’adresse</strong>
         <span>Dans Chrome, Edge ou Brave sur ordinateur, cliquez sur l’icône « Installer » à droite de l’URL.</span>
        </div>
       </li>
       <li>
        <MoreVertical size={18} aria-hidden="true"/>
        <div>
         <strong>2. Ou passez par le menu du navigateur</strong>
         <span>Menu (⋮) → « Caster, enregistrer et partager » → « Installer MotoPedia ».</span>
        </div>
       </li>
       <li>
        <Smartphone size={18} aria-hidden="true"/>
        <div>
         <strong>3. Accès direct depuis votre bureau</strong>
         <span>MotoPedia disposera de sa propre fenêtre et se mettra à jour automatiquement.</span>
        </div>
       </li>
      </ol>
     )}

     <p className="sys-note">
      Note : sur un navigateur ne supportant pas l’installation directe (comme Firefox bureau), ajoutez simplement cette page à vos favoris. Le cache hors ligne reste actif après votre première visite en HTTPS.
     </p>
    </div>

    <footer className="sys-modal-foot">
     <button type="button" className="btn-primary" onClick={onClose}>Compris</button>
    </footer>
   </div>
  </div>
 );
}
