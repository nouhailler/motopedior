import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowUpRight,BookOpen,Search,X} from 'lucide-react';
import {Photo,isApproved} from '../photos.jsx';
import {Reliability} from '../history/context.jsx';
import {constructionBounds} from '../history/domain.js';
import {EmptyState} from './ui.jsx';
import {BikeCard} from './BikeCard.jsx';
import {ContextualGuide,HelpTooltip} from './HelpTooltip.jsx';

export function ManufacturersDirectory({
 inventory,
 data,
 favorites,
 selectedMakerId,
 onSelectMaker,
 onOpenVehicle,
 onToggleFavorite,
 onOpenInventoryMakers
}){
 const [query,setQuery]=useState('');
 const [country,setCountry]=useState('');
 const dossierRef=useRef(null);

 const manufacturers=inventory?.manufacturers||[];
 const brands=inventory?.brands||[];
 const sources=inventory?.sources||[];

 const countries=useMemo(()=>{
  return [...new Set(manufacturers.map(m=>m.origin_country).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
 },[manufacturers]);

 const enriched=useMemo(()=>{
  return manufacturers.map(m=>{
   const makerBikes=data.filter(b=>b.historyVehicle?.manufacturer_id===m.id);
   const makerBrands=brands.filter(b=>b.manufacturer_id===m.id);
   const years=makerBikes
    .map(b=>b.historyVehicle?constructionBounds(b.historyVehicle)?.start:b.year)
    .filter(y=>y!==null&&y!==undefined);
   const minYear=years.length?Math.min(...years):null;
   const maxYear=years.length?Math.max(...years):null;
   const coverBike=makerBikes.find(b=>b.historyVehicle?.review?.status==='verified'&&isApproved(b.photo)&&b.photo.match==='exact')
    ||makerBikes.find(b=>isApproved(b.photo))
    ||null;
   return {...m,bikes:makerBikes,brands:makerBrands,minYear,maxYear,coverBike};
  }).sort((a,b)=>b.bikes.length-a.bikes.length||a.name.localeCompare(b.name,'fr'));
 },[manufacturers,brands,data]);

 const filtered=useMemo(()=>{
  const q=query.trim().toLocaleLowerCase('fr');
  return enriched.filter(m=>{
   const matchesCountry=!country||m.origin_country===country;
   if(!matchesCountry)return false;
   if(!q)return true;
   return [m.name,m.official_name,...(m.aliases||[]),m.origin_country,m.city,...m.brands.map(b=>b.name)]
    .filter(Boolean)
    .join(' ')
    .toLocaleLowerCase('fr')
    .includes(q);
  });
 },[enriched,query,country]);

 const activeMaker=enriched.find(m=>m.id===selectedMakerId)||null;

 useEffect(()=>{
  if(activeMaker){
   dossierRef.current?.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
 },[activeMaker?.id]);

 return (
  <section className="makers-shell" aria-label="Espace constructeurs">
   <ContextualGuide
    id="manufacturers"
    title="Explorer les constructeurs"
    description="Consultez l’histoire industrielle de chaque marque, ses dates connues de création et l’ensemble des motos associées dans MotoPedia."
    tips={[
     'Cliquez sur « Voir les modèles » pour ouvrir le dossier complet du constructeur.',
     'Les mentions « Non documentée » indiquent qu’aucune source primaire n’a encore été enregistrée.'
    ]}
   />
   <div className="filter-panel" style={{marginBottom:0,alignItems:'end'}}>
    <label>
     <span className="mp-label-row">
      Rechercher un constructeur ou une marque
      <HelpTooltip text="Tapez un nom de constructeur, une marque commerciale, une ville ou un ancien nom pour filtrer l’annuaire."/>
     </span>
     <div style={{background:'var(--mp-surface-2)',padding:'8px 12px',border:'1px solid var(--mp-border-strong)',display:'flex',alignItems:'center',gap:8,minHeight:40}}>
      <Search size={16} aria-hidden="true"/>
      <input
       value={query}
       onChange={e=>setQuery(e.target.value)}
       placeholder="BMW, Peugeot, Moto Guzzi, Veloce…"
       aria-label="Rechercher un constructeur"
       style={{background:'none',border:0,outline:0,color:'var(--mp-text)',width:'100%',fontSize:13}}
      />
     </div>
    </label>
    <label>
     <span className="mp-label-row">
      Pays d’origine
      <HelpTooltip text="Affiche uniquement les constructeurs rattachés au pays sélectionné."/>
     </span>
     <select aria-label="Filtrer les constructeurs par pays" value={country} onChange={e=>setCountry(e.target.value)}>
      <option value="">Tous les pays ({countries.length})</option>
      {countries.map(c=><option key={c} value={c}>{c}</option>)}
     </select>
    </label>
    {onOpenInventoryMakers&&(
     <button type="button" className="btn-secondary" onClick={onOpenInventoryMakers} style={{justifySelf:'end'}}>
      <BookOpen size={15}/> Documenter dans l’Inventaire
     </button>
    )}
   </div>

   {activeMaker&&(
    <article className="maker-dossier" ref={dossierRef} aria-label={`Dossier constructeur ${activeMaker.name}`}>
     <div className="maker-dossier-hero">
      <div className="maker-dossier-media">
       {activeMaker.coverBike?(
        <Photo m={activeMaker.coverBike} eager/>
       ):(
        <div className="maker-monogram" aria-hidden="true">{activeMaker.name.slice(0,2).toUpperCase()}</div>
       )}
      </div>

      <div>
       <div className="maker-dossier-head">
        <div>
         <span className="eyebrow" style={{marginBottom:6}}>
          {activeMaker.origin_country||'Pays non documenté'}{activeMaker.city?` · ${activeMaker.city}`:''}
         </span>
         <h3>{activeMaker.name}</h3>
         <Reliability level={activeMaker.confidence}/>
        </div>
        <button type="button" className="icon-btn" aria-label="Fermer le dossier constructeur" onClick={()=>onSelectMaker(null)}>
         <X size={18}/>
        </button>
       </div>

       <dl className="maker-facts">
        <div>
         <dt>Nom officiel</dt>
         <dd>{activeMaker.official_name||'Non documenté'}</dd>
        </div>
        <div>
         <dt>Création / dissolution</dt>
         <dd>{activeMaker.foundation_year??'Non documentée'} / {activeMaker.dissolution_year??'Non documentée'}</dd>
        </div>
        <div>
         <dt>Marques associées</dt>
         <dd>{activeMaker.brands.map(b=>b.name).join(', ')||'Aucune marque distincte'}</dd>
        </div>
        <div>
         <dt>Repères catalogués</dt>
         <dd>
          {activeMaker.bikes.length} {activeMaker.bikes.length>1?'modèles':'modèle'}
          {activeMaker.minYear!==null?` (${activeMaker.minYear}${activeMaker.maxYear&&activeMaker.maxYear!==activeMaker.minYear?`–${activeMaker.maxYear}`:''})`:''}
         </dd>
        </div>
       </dl>
      </div>
     </div>

     {activeMaker.history&&<p style={{fontSize:14.5,lineHeight:1.65,color:'var(--mp-text-muted)',margin:0,maxWidth:'72ch'}}>{activeMaker.history}</p>}

     {activeMaker.source_ids?.length>0&&(
      <div className="documentation-links" style={{margin:0}}>
       {activeMaker.source_ids.map(id=>{
        const s=sources.find(x=>x.id===id);
        return s&&<a key={id} href={s.url} target="_blank" rel="noreferrer">{s.title} ({s.reliability}) ↗</a>;
       })}
      </div>
     )}

     {activeMaker.bikes.length>0?(
      <div className="moto-grid">
       {activeMaker.bikes.map(bike=>(
        <BikeCard
         key={bike.id}
         bike={bike}
         isFavorite={favorites.includes(bike.id)}
         onOpen={onOpenVehicle}
         onToggleFavorite={onToggleFavorite}
        />
       ))}
      </div>
     ):(
      <p className="history-note">Aucune fiche véhicule actuellement rattachée à ce constructeur.</p>
     )}
    </article>
   )}

   {filtered.length===0?(
    <EmptyState
     title="Aucun constructeur trouvé"
     description="Modifiez votre recherche ou réinitialisez le filtre de pays."
     actionLabel="Réinitialiser"
     onAction={()=>{setQuery('');setCountry('');}}
    />
   ):(
    <div className="manufacturer-grid">
     {filtered.map(m=>(
      <article key={m.id}>
       <div className="maker-card-visual">
        {m.coverBike?(
         <Photo m={m.coverBike}/>
        ):(
         <div className="maker-monogram" aria-hidden="true">{m.name.slice(0,2).toUpperCase()}</div>
        )}
       </div>
       <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}>
        <Reliability level={m.confidence}/>
        <span className="section-count">{m.bikes.length} {m.bikes.length>1?'fiches':'fiche'}</span>
       </div>
       <h3>{m.name}</h3>
       <p>{m.origin_country||'Pays inconnu'}{m.city?` · ${m.city}`:''}</p>
       <dl>
        <dt>Marques</dt>
        <dd>{m.brands.map(b=>b.name).join(', ')||'Non documentées'}</dd>
        <dt>Création</dt>
        <dd>{m.foundation_year??'Non documentée'}</dd>
        <dt>Repères</dt>
        <dd>{m.minYear!==null?`${m.minYear}${m.maxYear&&m.maxYear!==m.minYear?`–${m.maxYear}`:''}`:'Non daté'}</dd>
       </dl>
       <p>{m.history}</p>
       <button
        type="button"
        onClick={()=>onSelectMaker(m.id)}
       >
        Voir les modèles ({m.bikes.length}) <ArrowUpRight size={14}/>
       </button>
      </article>
     ))}
    </div>
   )}
  </section>
 );
}
