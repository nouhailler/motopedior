import React,{useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,ChevronDown,Heart,Maximize2,Plus,Share2,X} from 'lucide-react';
import {Photo,PhotoCredit} from '../photos.jsx';
import {HistoricalDetail} from '../history/Detail.jsx';
import {Reliability} from '../history/context.jsx';
import {VehicleStatusLine} from './ui.jsx';
import {HelpTooltip} from './HelpTooltip.jsx';

export function VehicleModal({
 vehicle,
 collections,
 onClose,
 onToggleFavorite,
 onAddToCollection,
 onShare,
 onOpenDocumentation,
 onSelectVehicleId,
 onStep
}){
 const [full,setFull]=useState(false);
 const [activeImage,setActiveImage]=useState(null);
 const [expanded,setExpanded]=useState(false);
 const closeRef=useRef(null);

 useEffect(()=>{
  setActiveImage(null);
  setExpanded(false);
  setFull(false);
 },[vehicle?.id]);

 useEffect(()=>{
  if(!vehicle)return;
  closeRef.current?.focus();
  const onKey=e=>{
   if(e.key==='Escape'){
    if(full)setFull(false);
    else onClose();
    return;
   }
   if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
   if(onStep&&e.key==='ArrowLeft')onStep(-1);
   if(onStep&&e.key==='ArrowRight')onStep(1);
  };
  window.addEventListener('keydown',onKey);
  return ()=>window.removeEventListener('keydown',onKey);
 },[vehicle,full,onClose,onStep]);

 if(!vehicle)return null;
 const activePhoto=activeImage||vehicle.photo;
 const isSaved=collections['Mes favoris']?.includes(vehicle.id);

 return (
  <div
   className={`modal-backdrop ${full?'fullscreen':''}`}
   role="dialog"
   aria-modal="true"
   aria-label={`Dossier ${vehicle.brand} ${vehicle.model}`}
   onClick={()=>{setFull(false);onClose();}}
  >
   <div className="detail" onClick={e=>e.stopPropagation()}>
    <div className="detail-photo">
     <div className="detail-photo-stage">
      <Photo m={vehicle} asset={activeImage||undefined} eager/>
      <button
       ref={closeRef}
       type="button"
       className="close icon-btn"
       aria-label="Fermer le dossier"
       onClick={()=>{setFull(false);onClose();}}
      >
       <X size={19}/>
      </button>
      <button
       type="button"
       className="maximize icon-btn"
       aria-label={full?'Réduire la photographie':'Afficher la photographie en plein écran'}
       onClick={()=>setFull(f=>!f)}
      >
       <Maximize2 size={18}/>
      </button>
     </div>

     <div className="detail-photo-footer">
      {vehicle.gallery?.length>0&&(
       <div className="gallery-thumbs" aria-label="Vues additionnelles">
        <button
         type="button"
         className={!activeImage?'active':''}
         aria-label="Photo principale"
         onClick={()=>setActiveImage(null)}
        >
         <img src={vehicle.photo?.local?.[480]||'/image-unavailable.svg'} alt="Vue principale" className="loaded"/>
        </button>
        {vehicle.gallery.map(g=>(
         <button
          type="button"
          key={g.image}
          className={activeImage?.image===g.image?'active':''}
          aria-label="Vue additionnelle"
          onClick={()=>setActiveImage(g)}
         >
          <img src={g.local?.[480]||g.image} alt="Vue additionnelle" className="loaded"/>
         </button>
        ))}
       </div>
      )}
      <span className="image-note"><PhotoCredit photo={activePhoto}/></span>
     </div>
    </div>

    {!full&&(
     <div className="detail-content">
      <div className="detail-header-nav">
       <span className="eyebrow" style={{margin:0}}>01 · Notice d’inventaire</span>
       {onStep&&(
        <div className="detail-step-btns">
         <button type="button" aria-label="Fiche précédente" onClick={()=>onStep(-1)}>
          <ArrowLeft size={14}/> Précédente
         </button>
         <button type="button" aria-label="Fiche suivante" onClick={()=>onStep(1)}>
          Suivante <ArrowRight size={14}/>
         </button>
        </div>
       )}
      </div>

      <p className="eyebrow">{vehicle.brand} · {vehicle.country}</p>
      <h2>
       {vehicle.model}
       <span>{vehicle.dateLabel||vehicle.year||'Construction non datée'}</span>
      </h2>

      <div className="detail-meta">
       <span>{vehicle.historicalLabel||vehicle.category}</span>
       <span aria-hidden="true">·</span>
       <VehicleStatusLine vehicle={vehicle}/>
       {vehicle.historyVehicle&&<Reliability level={vehicle.historyVehicle.confidence.global}/>}
       <HelpTooltip text="Indice de fiabilité des sources : A (source primaire/musée), B (référence spécialisée solide), C (source secondaire), D (à vérifier sur source primaire)."/>
      </div>

      <div className="photo-validation">
       <span>
        {activePhoto?.mediaKind==='archive'
         ?'02 · Document d’époque'
         :activePhoto?.mediaKind==='illustration'
          ?'02 · Illustration du modèle'
          :activePhoto?.match==='exact'
           ?'02 · Photographie du modèle'
           :activePhoto?.match==='approximate'
            ?'02 · Photographie d’un exemplaire ou d’une variante proche'
            :'02 · Aucune photographie validée'}
       </span>
       <p>{activePhoto?.reviewNote||vehicle.photoStatusNote||'Aucun visuel validé sous licence compatible.'}</p>
      </div>

      <div className="dossier-section">
       <h3 className="dossier-section-title">03 · Présentation &amp; synthèse technique</h3>
       <p className={`description ${expanded?'':'clamped'}`}>
        {vehicle.description||'Aucune présentation historique renseignée pour cette fiche.'}
       </p>
       {vehicle.description&&vehicle.description.length>190&&(
        <button type="button" className="read-more" onClick={()=>setExpanded(e=>!e)}>
         {expanded?'Réduire':'Lire la suite'} <ChevronDown size={14}/>
        </button>
       )}
       <table className="spec-ledger" aria-label="Synthèse technique">
        <tbody>
         <tr>
          <th scope="row">Cylindrée</th>
          <td>{vehicle.engine}</td>
         </tr>
         <tr>
          <th scope="row">Puissance</th>
          <td>{vehicle.power}</td>
         </tr>
         <tr>
          <th scope="row">Poids indicatif</th>
          <td>{vehicle.weight}</td>
         </tr>
        </tbody>
       </table>
      </div>

      <HistoricalDetail
       vehicle={vehicle.historyVehicle}
       onDocumentation={onOpenDocumentation}
       onSelectVehicle={onSelectVehicleId}
      />

      <div className="dossier-section">
       <h3 className="dossier-section-title">10 · Collections, partage &amp; archives</h3>
       <div className="detail-actions">
        <button type="button" className="favorite-action" onClick={()=>onToggleFavorite(vehicle)}>
         <Heart size={17} fill={isSaved?'currentColor':'none'}/>
         {isSaved?'Dans mes favoris':'Ajouter aux favoris'}
        </button>
        <button type="button" aria-label="Partager la fiche" onClick={()=>onShare(vehicle)}>
         <Share2 size={18}/>
        </button>
       </div>
       <label className="add-collection">
        <span className="mp-label-row">
         <Plus size={15}/> Enregistrer dans une collection
         <HelpTooltip text="Rangez cette moto dans une de vos listes personnelles (enregistrées uniquement sur votre appareil, accessibles hors ligne)."/>
        </span>
        <select
         aria-label="Choisir une collection"
         value=""
         onChange={e=>e.target.value&&onAddToCollection(vehicle,e.target.value)}
        >
         <option value="">Choisir…</option>
         {Object.keys(collections).map(c=>(
          <option key={c} value={c}>{collections[c].includes(vehicle.id)?'✓ ':''}{c}</option>
         ))}
        </select>
       </label>
       <div className="documentation-links">
        {vehicle.documentation?.map(source=>(
         <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
          {source.role==='primary'?'Source historique':'Documentation complémentaire'} · {source.provider==='Wikipedia'?'Wikipédia':source.provider} ↗
         </a>
        ))}
        {activePhoto?.originalUrl&&(
         <a href={activePhoto.originalUrl} target="_blank" rel="noreferrer">
          Photo originale en haute définition ↗
         </a>
        )}
       </div>
      </div>

      <p className="detail-foot">
       Inventaire MotoPedia · Les valeurs marquées « Inconnu » ou « D » demeurent à vérifier sur sources primaires.
      </p>
     </div>
    )}
   </div>
  </div>
 );
}
