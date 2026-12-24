import React,{useEffect,useState} from 'react';
import {BookOpen,Compass,Download,Scale,ShieldAlert,X} from 'lucide-react';
import {BrandLogo} from './BrandLogo.jsx';

export const ONBOARDING_STORAGE_KEY='motopedia-onboarding-accepted-v1';

export function LegalOnboardingModal({
 open,
 isFirstVisit,
 onAccept,
 onClose,
 onInstall,
 isInstalled
}){
 const [accepted,setAccepted]=useState(!isFirstVisit);
 const [showError,setShowError]=useState(false);

 useEffect(()=>{
  if(open){
   setAccepted(!isFirstVisit);
   setShowError(false);
  }
 },[open,isFirstVisit]);

 useEffect(()=>{
  if(!open||isFirstVisit)return undefined;
  const onKey=e=>{
   if(e.key==='Escape')onClose();
  };
  window.addEventListener('keydown',onKey);
  return ()=>window.removeEventListener('keydown',onKey);
 },[open,isFirstVisit,onClose]);

 if(!open)return null;

 const handleConfirm=()=>{
  if(isFirstVisit&&!accepted){
   setShowError(true);
   return;
  }
  onAccept();
 };

 return (
  <div
   className="modal-backdrop sys-modal-backdrop"
   role="dialog"
   aria-modal="true"
   aria-labelledby="onboarding-title"
   onClick={()=>{if(!isFirstVisit)onClose();}}
  >
   <div className="sys-modal sys-modal-wide onboarding-modal" onClick={e=>e.stopPropagation()}>
    <header className="sys-modal-head">
     <BrandLogo size={34} showTagline/>
     {!isFirstVisit&&(
      <button type="button" className="icon-btn sys-close-btn" aria-label="Fermer les mentions légales" onClick={onClose}>
       <X size={18}/>
      </button>
     )}
    </header>

    <div className="sys-modal-body">
     <div>
      <p className="eyebrow" style={{marginBottom:8}}>
       <span className="eyebrow-rule" aria-hidden="true"/>Bienvenue &amp; mentions légales
      </p>
      <h2 id="onboarding-title" className="onboarding-title">
       Explorez l’histoire documentée de la motocyclette.
      </h2>
      <p className="sys-intro">
       MotoPedia rassemble des fiches patrimoniales depuis 1867 avec leurs sources, dates distinctes et crédits photographiques. Voici trois repères rapides pour bien débuter.
      </p>
     </div>

     <div className="onboarding-steps">
      <article>
       <Compass size={18} aria-hidden="true"/>
       <strong>1. Naviguer par catégorie</strong>
       <p>Utilisez le menu hamburger en haut à gauche pour accéder à la Galerie, à la Chronologie, aux Constructeurs, à vos Collections et à l’Inventaire.</p>
      </article>
      <article>
       <BookOpen size={18} aria-hidden="true"/>
       <strong>2. Comprendre chaque champ</strong>
       <p>Des guides contextuels et des petites icônes « ? » expliquent chaque filtre, niveau de fiabilité (A à D) et bouton au survol ou au toucher.</p>
      </article>
      <article>
       <Download size={18} aria-hidden="true"/>
       <strong>3. Consulter hors ligne</strong>
       <p>Ajoutez l’application à votre écran d’accueil pour garder vos favoris, vos notes et le catalogue disponibles sans connexion sur cet appareil.</p>
      </article>
     </div>

     <section className="legal-box" aria-label="Mentions légales et clause de non-responsabilité">
      <div className="legal-box-head">
       <ShieldAlert size={18} aria-hidden="true"/>
       <h3>Mentions légales &amp; non-responsabilité</h3>
      </div>
      <p>
       <strong>Exclusion de responsabilité sur les données :</strong> les informations historiques, techniques, chronologiques, photographiques et bibliographiques présentées dans MotoPedia sont fournies <em>« en l’état »</em>, à titre purement informatif et documentaire. L’auteur et éditeur de l’application <strong>n’est pas responsable</strong> des éventuelles erreurs, omissions, imprécisions, contradictions ou interprétations liées aux données fournies dans l’application, ni de l’usage qui en est fait.
      </p>
      <ul>
       <li>
        <strong>Sources &amp; vérifications :</strong> les fiches s’appuient sur des archives publiques et des ouvrages tiers. Les valeurs marquées « Inconnu », « Non documentée » ou de niveau « D » restent à vérifier auprès de sources primaires.
       </li>
       <li>
        <strong>Crédits photo &amp; licences :</strong> les photographies issues de Wikimedia Commons demeurent sous la licence et l’attribution de leurs auteurs respectifs, indiquées sous chaque image.
       </li>
       <li>
        <strong>Stockage local :</strong> vos collections, favoris et éditions sont enregistrés localement sur votre appareil (IndexedDB) sans compte utilisateur ni serveur distant.
       </li>
      </ul>
     </section>

     {isFirstVisit&&(
      <label className={`legal-accept-check ${showError?'has-error':''}`}>
       <input
        type="checkbox"
        checked={accepted}
        onChange={e=>{setAccepted(e.target.checked);setShowError(false);}}
       />
       <span>
        J’ai lu et compris ces mentions légales, notamment que l’auteur n’est pas responsable de l’exactitude des données fournies dans l’application.
       </span>
      </label>
     )}
     {showError&&(
      <p className="legal-error-msg" role="alert">
       Veuillez cocher la case ci-dessus pour confirmer votre prise de connaissance avant de continuer.
      </p>
     )}
    </div>

    <footer className="sys-modal-foot onboarding-foot">
     {!isInstalled&&onInstall&&(
      <button type="button" className="btn-secondary" onClick={onInstall}>
       <Download size={15} aria-hidden="true"/> Installer l’application
      </button>
     )}
     <button type="button" className="btn-primary" onClick={handleConfirm}>
      <Scale size={15} aria-hidden="true"/>
      <span>{isFirstVisit?'J’ai compris et entrer dans MotoPedia':'Fermer'}</span>
     </button>
    </footer>
   </div>
  </div>
 );
}
