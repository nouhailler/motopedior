import React from 'react';
import {ArrowUpRight,Heart} from 'lucide-react';
import {Photo,PhotoCredit} from '../photos.jsx';
import {Reliability} from '../history/context.jsx';
import {VehicleStatusLine} from './ui.jsx';

export function BikeCard({bike,isFavorite,onOpen,onToggleFavorite}){
 return (
  <article className="moto-card">
   <div className="card-photo">
    <button
     type="button"
     className="photo-link"
     onClick={()=>onOpen(bike)}
     aria-label={`Ouvrir le dossier ${bike.brand} ${bike.model}`}
    >
     <Photo m={bike}/>
    </button>
    <div className="card-photo-bar">
     <span className="card-category">{bike.category}</span>
     <button
      type="button"
      className={`card-heart ${isFavorite?'saved':''}`}
      onClick={()=>onToggleFavorite(bike)}
      aria-label={isFavorite?`Retirer ${bike.model} des favoris`:`Ajouter ${bike.model} aux favoris`}
      aria-pressed={isFavorite}
     >
      <Heart size={17} fill={isFavorite?'currentColor':'none'}/>
     </button>
    </div>
    {(bike.photoStatus!=='exact'||bike.photo?.mediaKind==='illustration')&&(
     <span className="photo-caption">
      {bike.photo?.mediaKind==='illustration'
       ?'Illustration'
       :bike.photoStatus==='approximate'
        ?'Variante / exemplaire proche'
        :'Visuel de remplacement'}
     </span>
    )}
   </div>

   <div className="card-body">
    <button type="button" className="card-info" onClick={()=>onOpen(bike)}>
     <div>
      <div className="card-meta-line">
       <strong>{bike.brand}</strong>
       <span aria-hidden="true">·</span>
       <span>{bike.country}</span>
      </div>
      <h3>{bike.model}</h3>
      {bike.historicalLabel&&<small className="historical-card-label">{bike.historicalLabel}</small>}
     </div>
     <span className="year">
      {bike.dateLabel}
      <ArrowUpRight size={15} aria-hidden="true"/>
     </span>
    </button>

    <div className="card-status-row">
     <VehicleStatusLine vehicle={bike}/>
     {bike.historyVehicle&&<Reliability level={bike.historyVehicle.confidence.global}/>}
    </div>

    <PhotoCredit photo={bike.photo} className="card-credit"/>
   </div>
  </article>
 );
}
