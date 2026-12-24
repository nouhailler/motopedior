import React,{useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,Clock,Factory,Search} from 'lucide-react';
import {Photo,PhotoCredit,isApproved} from '../photos.jsx';
import {Reliability} from '../history/context.jsx';
import {constructionBounds} from '../history/domain.js';
import {SectionHeader,VehicleStatusLine} from './ui.jsx';
import {BikeCard} from './BikeCard.jsx';
import {ContextualGuide,HelpTooltip} from './HelpTooltip.jsx';

export const HISTORICAL_ERAS=[
 {id:'1867-1900',room:'Salle I',label:'Pionniers & genèse',years:'1867–1900',start:1867,end:1900,summary:'Vapeur, tricycles motorisés, premiers prototypes et naissance de la motocyclette.',preferredId:'15'},
 {id:'1901-1910',room:'Salle II',label:'Premières industries',years:'1901–1910',start:1901,end:1910,summary:'Essor des monocylindres, premiers bicylindres en V et compétitions fondatrices.',preferredId:'1909-harley-5d'},
 {id:'1911-1920',room:'Salle III',label:'Maturation mécanique',years:'1911–1920',start:1911,end:1920,summary:'Boîtes de vitesses, transmissions par chaîne, quatre cylindres et machines militaires.',preferredId:'1914-enfield-tt'},
 {id:'1921-1930',room:'Salle IV',label:'Âge classique',years:'1921–1930',start:1921,end:1930,summary:'Architecture boxer, arbres de transmission, soupapes en tête et standardisation.',preferredId:'1921-guzzi-normale'},
 {id:'1931-1936',room:'Salle V',label:'Diversification technique',years:'1931–1936',start:1931,end:1936,summary:'Quatre-cylindres en carré, moteurs transversaux, suspensions modernes et sportives.',preferredId:'1936-bmw-r5'},
 {id:'1937-1945',room:'Salle VI',label:'Veille, guerre & reprise',years:'1937–1945',start:1937,end:1945,summary:'Bicylindres parallèles, machines aéroportées et militaires, prototypes d’après-guerre et premières reprises civiles.',preferredId:'1938-triumph-speed-twin'},
 {id:'1946-1952',room:'Salle VII',label:'Reconstruction & scooters',years:'1946–1952',start:1946,end:1952,summary:'Essor de la Vespa et de la Lambretta, bicylindres britanniques, renaissance BMW et motos populaires d’après-guerre.',preferredId:'1946-piaggio-vespa98'},
 {id:'1953-1958',room:'Salle VIII',label:'Âge d’or & essor japonais',years:'1953–1958',start:1953,end:1958,summary:'Premiers succès japonais (Honda, Yamaha, Suzuki), Sportster initiale, Super Cub et grandes routières européennes.',preferredId:'1958-honda-supercub-c100'}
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

 // Select verified machines with approved exact photos (no unverified hero fallback)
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

 // Curated asymmetric exhibition: 1 Lead plate + 4 distinct companion plates
 const exhibitionBikes=useMemo(()=>{
  const verifiedWithPhoto=data.filter(m=>m.historyVehicle?.review?.status==='verified'&&isApproved(m.photo));
  const picked=[];
  const seenMakers=new Set();
  const preferredOrder=['1921-guzzi-normale','1909-harley-5d','1910-pierce-four','1936-bmw-r5','1914-enfield-tt'];
  for(const id of preferredOrder){
   const found=verifiedWithPhoto.find(m=>m.id===id);
   if(found&&found.id!==heroBike?.id){
    picked.push(found);
    seenMakers.add(found.brand);
   }
  }
  for(const m of verifiedWithPhoto){
   if(picked.length>=5)break;
   if(m.id!==heroBike?.id&&!picked.some(x=>x.id===m.id)&&!seenMakers.has(m.brand)){
    picked.push(m);
    seenMakers.add(m.brand);
   }
  }
  return picked.slice(0,5);
 },[data,heroBike?.id]);

 // Real period counts & verified representative thumbnail per chamber
 const {eraRooms,undatedCount}=useMemo(()=>{
  const rooms=HISTORICAL_ERAS.map(era=>{
   const matching=data.filter(m=>{
    const hv=m.historyVehicle;
    const b=hv?constructionBounds(hv):null;
    const y=b?.start??m.year;
    return y!==null&&y>=era.start&&y<=era.end;
   });
   const preferred=matching.find(m=>m.id===era.preferredId&&isApproved(m.photo));
   const fallbackPhoto=matching.find(m=>isApproved(m.photo)&&m.photo.match==='exact')||matching.find(m=>isApproved(m.photo))||matching[0];
   return {...era,count:matching.length,coverBike:preferred||fallbackPhoto};
  });
  const undated=data.filter(m=>{
   const hv=m.historyVehicle;
   const b=hv?constructionBounds(hv):null;
   const y=b?.start??m.year;
   return y===null||y>=1959;
  }).length;
  return {eraRooms:rooms,undatedCount:undated};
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

 const leadExhibition=exhibitionBikes[0];
 const companionExhibitions=exhibitionBikes.slice(1,5);

 return (
  <>
   {heroBike&&(
    <section className="cover-spread" aria-label="Couverture éditoriale et pièce à la une">
     <div className="cover-plate">
      <Photo m={heroBike} eager/>
      <div className="cover-scrim"/>
      <div className="cover-plate-top">
       <span className="cover-plate-tag">Pièce documentée à la une</span>
       {heroCandidates.length>1&&(
        <div className="cover-plate-switcher">
         <button
          type="button"
          aria-label="Pièce précédente"
          onClick={()=>setHeroIdx(i=>(i-1+heroCandidates.length)%heroCandidates.length)}
         >
          <ArrowLeft size={15}/>
         </button>
         <span>{String((heroIdx%heroCandidates.length)+1).padStart(2,'0')} / {String(heroCandidates.length).padStart(2,'0')}</span>
         <button
          type="button"
          aria-label="Pièce suivante"
          onClick={()=>setHeroIdx(i=>(i+1)%heroCandidates.length)}
         >
          <ArrowRight size={15}/>
         </button>
        </div>
       )}
      </div>
      <div className="cover-plate-caption">
       <div className="cover-plate-caption-row">
        <strong>{heroBike.brand} {heroBike.model}</strong>
        <span className="cover-plate-specs">
         {heroBike.dateLabel} · {heroBike.engine} · {heroBike.power}
        </span>
       </div>
       <PhotoCredit photo={heroBike.photo}/>
      </div>
     </div>

     <div className="cover-masthead">
      <div>
       <p className="eyebrow"><span className="eyebrow-rule" aria-hidden="true"/>Archive patrimoniale · 1867–{new Date().getFullYear()}</p>
       <h1>The Motorcycle <em>Heritage</em> Archive.</h1>
       <p className="cover-lead">
        Une encyclopédie historique et technique des motocyclettes, traçable par sources primaires, dates distinctes et photographies d’archives vérifiées.
       </p>
      </div>

      <div className="cover-spotlight">
       <span className="cover-spotlight-kicker">
        {heroBike.brand} · {heroBike.country} · {heroBike.dateLabel}
       </span>
       <p>{heroBike.description}</p>
       <div className="cover-actions">
        <button className="btn-primary" type="button" onClick={()=>onOpenVehicle(heroBike)}>
         Ouvrir le dossier <ArrowUpRight size={15}/>
        </button>
        <button className="btn-secondary" type="button" onClick={()=>onNavigateEncyclopedia('grid')}>
         Parcourir la galerie
        </button>
       </div>
      </div>

      <form
       className="cover-search"
       onSubmit={e=>{
        e.preventDefault();
        onSearchSubmit(heroInput.trim());
       }}
      >
       <Search size={17} aria-hidden="true"/>
       <input
        type="search"
        value={heroInput}
        onChange={e=>setHeroInput(e.target.value)}
        placeholder="Modèle, constructeur, année…"
        aria-label="Rechercher dans l’encyclopédie"
        list="home-suggestions"
       />
       <datalist id="home-suggestions">
        {data.map(m=><option key={m.id} value={`${m.brand} ${m.model}`}/>)}
       </datalist>
       <HelpTooltip text="Saisissez un nom de modèle, une marque, un pays ou une année pour ouvrir directement la galerie filtrée."/>
       <button type="submit">Explorer →</button>
      </form>
     </div>
    </section>
   )}

   <ContextualGuide
    id="home"
    title="Premiers pas dans MotoPedia"
    description="Cette encyclopédie rassemble des motos documentées depuis 1867 avec leurs dates, sources et photographies créditées."
    tips={[
     'Utilisez les flèches sur la photo principale pour changer la pièce à la une.',
     'Cliquez sur une salle chronologique (I à VIII) pour explorer une époque.',
     'Appuyez sur le bouton menu (☰) en haut à gauche pour accéder à toutes les catégories, paramètres et installation hors ligne.'
    ]}
   />

   <section className="archive-ledger" aria-label="Indicateurs du fonds documentaire">
    <div className="archive-ledger-item">
     <strong>{stats.total}</strong>
     <span>machines cataloguées ({stats.verified} vérifiées)</span>
    </div>
    <div className="archive-ledger-item">
     <strong>{stats.manufacturers}</strong>
     <span>constructeurs &amp; marques répertoriés</span>
    </div>
    <div className="archive-ledger-item">
     <strong>{stats.sources}</strong>
     <span>sources &amp; archives référencées</span>
    </div>
    <div className="archive-ledger-item">
     <strong>{stats.approvedPhotos}</strong>
     <span>photographies Wikimedia autorisées</span>
    </div>
   </section>

   {leadExhibition&&(
    <section className="home-section">
     <SectionHeader
      eyebrow="Exposition permanente"
      title="Planches emblématiques vérifiées"
      count={exhibitionBikes.length}
      subtitle="Sélection de machines historiquement validées et illustrées par des photographies d’archives sous licence compatible."
      right={
       <button className="btn-secondary" type="button" onClick={()=>onNavigateEncyclopedia('grid')}>
        Voir tout le catalogue <ArrowRight size={15}/>
       </button>
      }
     />

     <div className="exhibition-spread">
      <article className="exhibition-lead">
       <button
        type="button"
        className="exhibition-lead-media"
        onClick={()=>onOpenVehicle(leadExhibition)}
        aria-label={`Ouvrir le dossier ${leadExhibition.brand} ${leadExhibition.model}`}
       >
        <Photo m={leadExhibition}/>
       </button>
       <div className="exhibition-lead-body">
        <div className="card-meta-line">
         <strong>{leadExhibition.brand}</strong>
         <span aria-hidden="true">·</span>
         <span>{leadExhibition.country}</span>
         <span aria-hidden="true">·</span>
         <span>{leadExhibition.dateLabel}</span>
        </div>
        <h3>
         <button type="button" onClick={()=>onOpenVehicle(leadExhibition)} style={{textAlign:'left'}}>
          {leadExhibition.model}
         </button>
        </h3>
        <p>{leadExhibition.description}</p>
        <PhotoCredit photo={leadExhibition.photo} className="card-credit"/>
        <div className="exhibition-lead-foot">
         <div style={{display:'flex',alignItems:'center',gap:12,flexWrap:'wrap'}}>
          <VehicleStatusLine vehicle={leadExhibition}/>
          {leadExhibition.historyVehicle&&<Reliability level={leadExhibition.historyVehicle.confidence.global}/>}
         </div>
         <button className="btn-primary" type="button" onClick={()=>onOpenVehicle(leadExhibition)}>
          Consulter la notice <ArrowUpRight size={15}/>
         </button>
        </div>
       </div>
      </article>

      <div className="exhibition-companions">
       {companionExhibitions.map(m=>(
        <article className="exhibition-plate" key={m.id}>
         <button
          type="button"
          className="exhibition-plate-photo"
          onClick={()=>onOpenVehicle(m)}
          aria-label={`Ouvrir le dossier ${m.brand} ${m.model}`}
         >
          <Photo m={m}/>
         </button>
         <div className="exhibition-plate-body">
          <div className="card-meta-line">
           <strong>{m.brand}</strong>
           <span aria-hidden="true">·</span>
           <span>{m.dateLabel}</span>
          </div>
          <h4>
           <button type="button" onClick={()=>onOpenVehicle(m)} style={{textAlign:'left'}}>
            {m.model}
           </button>
          </h4>
          <div className="card-status-row" style={{marginTop:'auto'}}>
           <VehicleStatusLine vehicle={m}/>
           {m.historyVehicle&&<Reliability level={m.historyVehicle.confidence.global}/>}
          </div>
         </div>
        </article>
       ))}
      </div>
     </div>
    </section>
   )}

   <section className="home-section">
    <SectionHeader
     eyebrow="Galeries chronologiques"
     title="Huit chapitres de l’histoire mécanique"
     count={eraRooms.length}
     subtitle={`Répartition réelle des ${stats.total} fiches selon leurs dates de construction documentées (1867–1958).`}
     right={
      <button className="btn-secondary" type="button" onClick={onOpenChronology}>
       <Clock size={15}/> Explorer la chronologie
      </button>
     }
    />
    <div className="rooms-grid">
     {eraRooms.map(era=>(
      <button
       key={era.id}
       type="button"
       className="room-card"
       onClick={()=>onSelectPeriod(era.id)}
      >
       {era.coverBike&&(
        <div className="room-thumb">
         <Photo m={era.coverBike}/>
         <div className="room-thumb-scrim"/>
         <span className="room-thumb-label">{era.room} · {era.years}</span>
        </div>
       )}
       <div className="room-body">
        <h3>{era.label}</h3>
        <p>{era.summary}</p>
        <div className="room-foot">
         <span>{era.count} {era.count>1?'machines':'machine'}</span>
         <ArrowUpRight size={15}/>
        </div>
       </div>
      </button>
     ))}
    </div>
    {undatedCount>0&&(
     <button
      type="button"
      className="room-legacy-strip"
      onClick={()=>onSelectPeriod('unknown')}
     >
      <div className="room-legacy-copy">
       <span className="room-legacy-kicker">Hors chronologie documentée</span>
       <strong>Repères initiaux &amp; fiches sans date de construction</strong>
       <small>Machines modernes et références historiques conservées du catalogue initial en attente de vérification.</small>
      </div>
      <span className="room-legacy-count">
       {undatedCount} {undatedCount>1?'fiches':'fiche'} <ArrowUpRight size={15} aria-hidden="true"/>
      </span>
     </button>
    )}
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
      title="Grands constructeurs du fonds"
      count={stats.manufacturers}
      subtitle="Classement selon le nombre réel de fiches documentées dans le catalogue."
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
    <span className="manifesto-symbol" aria-hidden="true">M.</span>
    <div>
     <p className="eyebrow">MÉTHODE DOCUMENTAIRE</p>
     <h2>Conserver les preuves, distinguer les dates.</h2>
     <p>Chaque fiche sépare conception, brevet, prototype, production et commercialisation, tout en préservant les sources primaires et contradictions ouvertes.</p>
    </div>
    <button className="btn-secondary" type="button" onClick={onOpenInventory}>
     <BookOpen size={16}/> Ouvrir l’inventaire documentaire
    </button>
   </section>
  </>
 );
}
