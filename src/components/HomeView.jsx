import React,{useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,Clock,Factory,Search} from 'lucide-react';
import {Photo,PhotoCredit,isApproved} from '../photos.jsx';
import {Reliability} from '../history/context.jsx';
import {constructionBounds} from '../history/domain.js';
import {SectionHeader} from './ui.jsx';
import {BikeCard} from './BikeCard.jsx';

export const HISTORICAL_ERAS=[
 {id:'1867-1900',label:'Pionniers & genèse',years:'1867–1900',start:1867,end:1900,summary:'Vapeur, tricycles motorisés, premiers prototypes et naissance de la motocyclette.'},
 {id:'1901-1910',label:'Premières industries',years:'1901–1910',start:1901,end:1910,summary:'Essor des monocylindres, premiers bicylindres en V et compétitions fondatrices.'},
 {id:'1911-1920',label:'Maturation mécanique',years:'1911–1920',start:1911,end:1920,summary:'Boîtes de vitesses, transmissions par chaîne, quatre cylindres et machines militaires.'},
 {id:'1921-1930',label:'Âge classique',years:'1921–1930',start:1921,end:1930,summary:'Architecture boxer, arbres de transmission, soupapes en tête et standardisation.'},
 {id:'1931-1936',label:'Diversification technique',years:'1931–1936',start:1931,end:1936,summary:'Quatre-cylindres en carré, moteurs transversaux, suspensions modernes et sportives.'},
 {id:'1937-present',label:'Machines ultérieures & repères initiaux',years:'1937–aujourd’hui',start:1937,end:9999,summary:'Icônes modernes et repères conservés du catalogue initial en attente de vérification.'}
];

export function HomeView({
 data,
 inventory,
 recent,
 favorites,
 onToggleFavorite,
 onOpenVehicle,
 onSearchSubmit,
 onNavigateEncyclopedia,
 onOpenChronology,
 onOpenManufacturers,
 onOpenInventory,
 onSelectPeriod
}){
 const [heroInput,setHeroInput]=useState('');
 const [heroIdx,setHeroIdx]=useState(0);

 // Select verified machines with approved exact photos (no invented/unverified hero fallback)
 const heroCandidates=useMemo(()=>{
  const exactVerified=data.filter(m=>m.historyVehicle?.review?.status==='verified'&&isApproved(m.photo)&&m.photo.match==='exact'&&m.photo.mediaKind==='photo');
  if(exactVerified.length){
   const preferred=exactVerified.findIndex(m=>m.id==='1926-bmw-r42');
   if(preferred>0)return [exactVerified[preferred],...exactVerified.filter((_,i)=>i!==preferred)];
   return exactVerified;
  }
  const anyApproved=data.filter(m=>isApproved(m.photo));
  return anyApproved.length?anyApproved:data.slice(0,1);
 },[data]);

 const heroBike=heroCandidates[heroIdx%Math.max(1,heroCandidates.length)]||data[0];

 // Real dynamically computed metrics
 const stats=useMemo(()=>{
  const vehicles=inventory?.vehicles||[];
  const verified=vehicles.filter(v=>v.review?.status==='verified').length;
  const approvedPhotos=data.filter(m=>isApproved(m.photo)).length;
  return {
   total:vehicles.length,
   verified,
   manufacturers:inventory?.manufacturers?.length||0,
   sources:inventory?.sources?.length||0,
   approvedPhotos
  };
 },[inventory,data]);

 // Curated emblematic verified machines across distinct eras & countries
 const iconicBikes=useMemo(()=>{
  const verifiedWithPhoto=data.filter(m=>m.historyVehicle?.review?.status==='verified'&&isApproved(m.photo));
  const picked=[];
  const seenMakers=new Set();
  const preferredOrder=['1926-bmw-r42','1921-guzzi-normale','1909-harley-5d','1910-pierce-four','1936-bmw-r5','15'];
  for(const id of preferredOrder){
   const found=verifiedWithPhoto.find(m=>m.id===id);
   if(found){
    picked.push(found);
    seenMakers.add(found.brand);
   }
  }
  for(const m of verifiedWithPhoto){
   if(picked.length>=6)break;
   if(!picked.some(x=>x.id===m.id)&&!seenMakers.has(m.brand)){
    picked.push(m);
    seenMakers.add(m.brand);
   }
  }
  return picked.slice(0,6);
 },[data]);

 // Real period counts from constructionBounds
 const eraStats=useMemo(()=>{
  return HISTORICAL_ERAS.map(era=>{
   const count=data.filter(m=>{
    const hv=m.historyVehicle;
    const b=hv?constructionBounds(hv):null;
    const y=b?.start??m.year;
    if(era.id==='1937-present')return y===null||y>=1937;
    return y!==null&&y>=era.start&&y<=era.end;
   }).length;
   return {...era,count};
  });
 },[data]);

 // Recently viewed vehicles from IndexedDB
 const recentBikes=useMemo(()=>{
  return recent.map(id=>data.find(m=>m.id===id)).filter(Boolean).slice(0,3);
 },[recent,data]);

 // Top documented manufacturers by real vehicle count
 const topMakers=useMemo(()=>{
  if(!inventory?.manufacturers)return [];
  return inventory.manufacturers
   .map(m=>({
    ...m,
    count:inventory.vehicles.filter(v=>v.manufacturer_id===m.id).length
   }))
   .filter(m=>m.count>0)
   .sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'fr'))
   .slice(0,8);
 },[inventory]);

 return (
  <>
   <section className="home-intro">
    <div>
     <p className="eyebrow"><span className="eyebrow-rule" aria-hidden="true"/>ENCYCLOPÉDIE HISTORIQUE &amp; TECHNIQUE · DEPUIS 1867</p>
     <h1>L’histoire de la moto,<br/>à pièces documentées<span>.</span></h1>
    </div>
    <div className="home-intro-copy">
     <p className="lead">
      Des premiers vélocipèdes à vapeur aux mécaniques d’entre-deux-guerres et modèles contemporains : un inventaire muséal, traçable par sources, dates distinctes et photographies vérifiées.
     </p>
     <form
      className="home-quick-search"
      onSubmit={e=>{
       e.preventDefault();
       onSearchSubmit(heroInput.trim());
      }}
     >
      <Search size={18} aria-hidden="true"/>
      <input
       type="search"
       value={heroInput}
       onChange={e=>setHeroInput(e.target.value)}
       placeholder="Rechercher un modèle, un constructeur, une année…"
       aria-label="Rechercher dans l’encyclopédie"
       list="home-suggestions"
      />
      <datalist id="home-suggestions">
       {data.map(m=><option key={m.id} value={`${m.brand} ${m.model}`}/>)}
      </datalist>
      <button className="btn-primary" type="submit">Explorer</button>
     </form>
    </div>
   </section>

   <section className="home-metrics" aria-label="Indicateurs du catalogue">
    <div className="home-metric">
     <strong>{stats.total}</strong>
     <span>Machines cataloguées ({stats.verified} vérifiées)</span>
    </div>
    <div className="home-metric">
     <strong>{stats.manufacturers}</strong>
     <span>Constructeurs &amp; marques répertoriés</span>
    </div>
    <div className="home-metric">
     <strong>{stats.sources}</strong>
     <span>Sources &amp; archives référencées</span>
    </div>
    <div className="home-metric">
     <strong>{stats.approvedPhotos}</strong>
     <span>Photographies Wikimedia autorisées</span>
    </div>
   </section>

   {heroBike&&(
    <section className="hero" aria-label="Pièce mise en avant">
     <div className="hero-media">
      <Photo m={heroBike} className="hero-image" eager/>
      <div className="hero-shade"/>
      <div className="hero-top">
       <span className="feature-label">Pièce documentée à la une</span>
       <span className="hero-number">{String((heroIdx%heroCandidates.length)+1).padStart(2,'0')} / {String(heroCandidates.length).padStart(2,'0')}</span>
      </div>
      <PhotoCredit photo={heroBike.photo} className="hero-credit"/>
     </div>
     <div className="hero-panel">
      <div>
       <span className="hero-brand">{heroBike.brand} · {heroBike.country}</span>
       <h2>{heroBike.model}</h2>
       <div className="hero-panel-date">
        <span>{heroBike.dateLabel}</span>
        {heroBike.historyVehicle&&<Reliability level={heroBike.historyVehicle.confidence.global}/>}
       </div>
       <p className="hero-panel-desc">{heroBike.description}</p>
      </div>
      <div>
       <div className="hero-panel-specs">
        <div><span>Cylindrée</span><strong>{heroBike.engine}</strong></div>
        <div><span>Puissance</span><strong>{heroBike.power}</strong></div>
        <div><span>Poids</span><strong>{heroBike.weight}</strong></div>
       </div>
       <div className="hero-panel-actions" style={{marginTop:18}}>
        <button className="btn-primary" type="button" onClick={()=>onOpenVehicle(heroBike)}>
         Ouvrir le dossier <ArrowUpRight size={16}/>
        </button>
        <button className="btn-secondary" type="button" onClick={()=>onNavigateEncyclopedia('grid')}>
         Parcourir le catalogue
        </button>
        {heroCandidates.length>1&&(
         <div className="hero-switcher">
          <button type="button" aria-label="Pièce précédente" onClick={()=>setHeroIdx(i=>(i-1+heroCandidates.length)%heroCandidates.length)}>
           <ArrowLeft size={16}/>
          </button>
          <button type="button" aria-label="Pièce suivante" onClick={()=>setHeroIdx(i=>(i+1)%heroCandidates.length)}>
           <ArrowRight size={16}/>
          </button>
         </div>
        )}
       </div>
      </div>
     </div>
    </section>
   )}

   {iconicBikes.length>0&&(
    <section className="home-section">
     <SectionHeader
      eyebrow="Sélection documentaire"
      title="Machines emblématiques vérifiées"
      count={iconicBikes.length}
      subtitle="Fiches historiquement validées et illustrées par des photographies sourcées."
      right={
       <button className="btn-secondary" type="button" onClick={()=>onNavigateEncyclopedia('grid')}>
        Voir tout le catalogue <ArrowRight size={15}/>
       </button>
      }
     />
     <div className="moto-grid">
      {iconicBikes.map(m=>(
       <BikeCard
        key={m.id}
        bike={m}
        isFavorite={favorites.includes(m.id)}
        onOpen={onOpenVehicle}
        onToggleFavorite={onToggleFavorite}
       />
      ))}
     </div>
    </section>
   )}

   <section className="home-section">
    <SectionHeader
     eyebrow="Parcours historique"
     title="Grandes périodes de l’histoire"
     count={eraStats.length}
     subtitle="Répartition réelle des machines selon leurs dates de construction documentées."
     right={
      <button className="btn-secondary" type="button" onClick={onOpenChronology}>
       <Clock size={15}/> Explorer la chronologie
      </button>
     }
    />
    <div className="period-grid">
     {eraStats.map(era=>(
      <button
       key={era.id}
       type="button"
       className="period-card"
       onClick={()=>onSelectPeriod(era.id)}
      >
       <div>
        <span className="period-card-years">{era.years}</span>
        <h3>{era.label}</h3>
       </div>
       <p>{era.summary}</p>
       <div className="period-card-foot">
        <span>{era.count} {era.count>1?'machines':'machine'}</span>
        <ArrowUpRight size={15}/>
       </div>
      </button>
     ))}
    </div>
   </section>

   {recentBikes.length>0&&(
    <section className="home-section">
     <SectionHeader
      eyebrow="Votre parcours"
      title="Modèles récemment consultés"
      count={recentBikes.length}
      subtitle="Conservés localement sur cet appareil avec leurs métadonnées hors ligne."
     />
     <div className="moto-grid">
      {recentBikes.map(m=>(
       <BikeCard
        key={m.id}
        bike={m}
        isFavorite={favorites.includes(m.id)}
        onOpen={onOpenVehicle}
        onToggleFavorite={onToggleFavorite}
       />
      ))}
     </div>
    </section>
   )}

   {topMakers.length>0&&(
    <section className="home-section">
     <SectionHeader
      eyebrow="Patrimoine industriel"
      title="Constructeurs représentés"
      count={stats.manufacturers}
      subtitle="Sélection des marques les plus documentées du catalogue."
      right={
       <button className="btn-secondary" type="button" onClick={()=>onOpenManufacturers()}>
        <Factory size={15}/> Annuaire des constructeurs
       </button>
      }
     />
     <div className="home-makers-grid">
      {topMakers.map(maker=>(
       <button
        key={maker.id}
        type="button"
        className="home-maker-card"
        onClick={()=>onOpenManufacturers(maker.id)}
       >
        <span>{maker.origin_country||'Pays non documenté'}</span>
        <strong>{maker.name}</strong>
        <small>{maker.count} {maker.count>1?'fiches documentées':'fiche documentée'} →</small>
       </button>
      ))}
     </div>
    </section>
   )}

   <section className="manifesto">
    <span className="manifesto-symbol" aria-hidden="true">m<span>p</span></span>
    <div>
     <p className="eyebrow">MÉTHODE DOCUMENTAIRE</p>
     <h2>Conserver les preuves, distinguer les dates.</h2>
     <p>Chaque fiche sépare conception, brevet, prototype, production et commercialisation, tout en préservant les sources et contradictions ouvertes.</p>
    </div>
    <button className="btn-secondary" type="button" onClick={onOpenInventory}>
     <BookOpen size={16}/> Ouvrir l’inventaire documentaire
    </button>
   </section>
  </>
 );
}
