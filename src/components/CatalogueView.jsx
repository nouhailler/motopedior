import React,{useEffect,useMemo,useRef,useState} from 'react';
import {
 ArrowLeft,
 ArrowRight,
 ArrowUpRight,
 Clock,
 Compass,
 Factory,
 Grid2X2,
 Heart,
 Layers,
 Plus,
 RotateCcw,
 Search,
 SlidersHorizontal,
 X
} from 'lucide-react';
import Fuse from 'fuse.js';
import {Photo,PhotoCredit,isApproved} from '../photos.jsx';
import {BikeCard} from './BikeCard.jsx';
import {ChronologyView} from './ChronologyView.jsx';
import {ManufacturersDirectory} from './ManufacturersDirectory.jsx';
import {EmptyState,SectionHeader} from './ui.jsx';
import {ContextualGuide,HelpTooltip} from './HelpTooltip.jsx';

export const CATEGORIES=['Toutes les motos','Sportive','Roadster','Néo-rétro','Trail','Custom','Vintage','Pionnière'];

const ERA_OPTIONS=[
 {value:'1867-1900',label:'1867–1900 · Pionniers'},
 {value:'1901-1910',label:'1901–1910 · Premières industries'},
 {value:'1911-1920',label:'1911–1920 · Maturation'},
 {value:'1921-1930',label:'1921–1930 · Âge classique'},
 {value:'1931-1936',label:'1931–1936 · Diversification'},
 {value:'1937-1941',label:'1937–1941 · Veille & entrée en guerre'},
 {value:'1942-1945',label:'1942–1945 · Guerre & reprise'},
 {value:'1946-1952',label:'1946–1952 · Reconstruction & scooters'},
 {value:'1953-1958',label:'1953–1958 · Âge d’or & Japon'},
 {value:'1946-1958',label:'1946–1958 · Après-guerre (complet)'},
 {value:'unknown',label:'Construction non datée'},
 {value:'Avant 1980',label:'Avant 1980 (toutes)'},
 {value:'1980–1999',label:'1980–1999'},
 {value:'Depuis 2000',label:'Depuis 2000'}
];

const STATUS_OPTIONS=[
 {value:'production',label:'Production commerciale'},
 {value:'limited_production',label:'Production limitée'},
 {value:'prototype',label:'Prototype construit'},
 {value:'experimental',label:'Expérimental'},
 {value:'unconfirmed',label:'Non confirmé'}
];

function matchesEra(year,era){
 if(!era)return true;
 if(era==='unknown')return year===null;
 if(era==='1937-present')return year===null||year>=1937;
 if(era==='1942-present')return year===null||year>=1942;
 if(era==='1946-present')return year===null||year>=1946;
 if(year===null)return false;
 if(era==='1867-1900')return year>=1867&&year<=1900;
 if(era==='1901-1910')return year>=1901&&year<=1910;
 if(era==='1911-1920')return year>=1911&&year<=1920;
 if(era==='1921-1930')return year>=1921&&year<=1930;
 if(era==='1931-1936')return year>=1931&&year<=1936;
 if(era==='1937-1941')return year>=1937&&year<=1941;
 if(era==='1942-1945')return year>=1942&&year<=1945;
 if(era==='1937-1945')return year>=1937&&year<=1945;
 if(era==='1946-1952')return year>=1946&&year<=1952;
 if(era==='1953-1958')return year>=1953&&year<=1958;
 if(era==='1946-1958')return year>=1946&&year<=1958;
 if(era==='Avant 1980')return year<1980;
 if(era==='1980–1999')return year>=1980&&year<2000;
 if(era==='Depuis 2000')return year>=2000;
 return true;
}

function editorialScore(bike){
 const verified=bike.historyVehicle?.review?.status==='verified'?100:0;
 const exact=bike.photo?.match==='exact'?40:isApproved(bike.photo)?20:0;
 const photoKind=bike.photo?.mediaKind==='photo'?10:0;
 return verified+exact+photoKind;
}

export function CatalogueView({
 page,
 data,
 inventory,
 collections,
 recent,
 viewMode,
 setViewMode,
 cat,
 setCat,
 query,
 setQuery,
 brand,
 setBrand,
 country,
 setCountry,
 era,
 setEra,
 statusFilter,
 setStatusFilter,
 sortBy,
 setSortBy,
 collection,
 setCollection,
 selectedMakerId,
 setSelectedMakerId,
 chronologyPeriod,
 searchInputRef,
 onOpenVehicle,
 onToggleFavorite,
 onCreateCollection,
 onNavigateDiscover,
 onOpenInventoryMakers,
 onResultsChange
}){
 const [filtersOpen,setFiltersOpen]=useState(false);
 const [limit,setLimit]=useState(10);
 const [carouselIndex,setCarouselIndex]=useState(0);
 const [creatingCol,setCreatingCol]=useState(false);
 const [newColName,setNewColName]=useState('');
 const sentinelRef=useRef(null);
 const touchStartX=useRef(0);

 const brandsList=useMemo(()=>[...new Set(data.map(m=>m.brand))].sort((a,b)=>a.localeCompare(b,'fr')),[data]);
 const countriesList=useMemo(()=>[...new Set(data.map(m=>m.country))].sort((a,b)=>a.localeCompare(b,'fr')),[data]);

 const results=useMemo(()=>{
  let list=data.filter(m=>{
   if(cat!=='Toutes les motos'&&m.category!==cat)return false;
   if(brand&&m.brand!==brand)return false;
   if(country&&m.country!==country)return false;
   if(!matchesEra(m.year,era))return false;
   if(statusFilter&&m.historyVehicle?.historical_status!==statusFilter)return false;
   return true;
  });

  if(query){
   list=new Fuse(list,{
    keys:['aliases','brand','model','category','country','year','propulsion','vehicleType','historicalLabel','dateLabel'],
    threshold:0.35
   }).search(query).map(x=>x.item);
  }else if(sortBy==='curated'){
   list=[...list].sort((a,b)=>editorialScore(b)-editorialScore(a)||(a.year??Infinity)-(b.year??Infinity));
  }else if(sortBy==='year-asc'||(sortBy==='default'&&cat==='Pionnière')){
   list=[...list].sort((a,b)=>(a.year??Infinity)-(b.year??Infinity)||a.model.localeCompare(b.model,'fr'));
  }else if(sortBy==='year-desc'){
   list=[...list].sort((a,b)=>(b.year??-Infinity)-(a.year??-Infinity)||a.model.localeCompare(b.model,'fr'));
  }else if(sortBy==='alpha'){
   list=[...list].sort((a,b)=>a.brand.localeCompare(b.brand,'fr')||a.model.localeCompare(b.model,'fr'));
  }

  if(page==='Collections'){
   list=list.filter(m=>collection==='Récemment consultées'?recent.includes(m.id):collections[collection]?.includes(m.id));
  }
  return list;
 },[data,cat,brand,country,era,statusFilter,sortBy,query,page,collection,recent,collections]);

 useEffect(()=>{
  onResultsChange?.(results);
 },[results,onResultsChange]);

 useEffect(()=>{
  setLimit(10);
  setCarouselIndex(0);
 },[cat,query,brand,country,era,statusFilter,sortBy,page,collection,viewMode]);

 useEffect(()=>{
  if(viewMode!=='grid'&&page!=='Collections')return;
  const el=sentinelRef.current;
  if(!el)return;
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting)setLimit(n=>n+10);
  },{rootMargin:'360px'});
  observer.observe(el);
  return ()=>observer.disconnect();
 },[results.length,viewMode,page]);

 const stepCarousel=n=>{
  setCarouselIndex(i=>(i+n+Math.max(1,results.length))%Math.max(1,results.length));
 };

 useEffect(()=>{
  if(page!=='Encyclopédie'||viewMode!=='discovery')return;
  const onKey=e=>{
   if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
   if(e.key==='ArrowRight')stepCarousel(1);
   if(e.key==='ArrowLeft')stepCarousel(-1);
  };
  window.addEventListener('keydown',onKey);
  return ()=>window.removeEventListener('keydown',onKey);
 },[page,viewMode,results.length]);

 const resetFilters=()=>{
  setBrand('');
  setCountry('');
  setEra('');
  setStatusFilter('');
  setSortBy('curated');
  setQuery('');
  setCat(CATEGORIES[0]);
 };

 const featured=results[carouselIndex%Math.max(1,results.length)];
 const activeFiltersCount=[brand,country,era,statusFilter,sortBy!=='curated'?sortBy:''].filter(Boolean).length;
 const favorites=collections['Mes favoris']||[];

 const handleCreateSubmit=e=>{
  e.preventDefault();
  const trimmed=newColName.trim();
  if(!trimmed)return;
  onCreateCollection(trimmed);
  setNewColName('');
  setCreatingCol(false);
 };

 const headerTitle=page==='Collections'
  ?collection
  :viewMode==='chronology'
   ?'Chronologie des constructions'
   :viewMode==='manufacturers'
    ?'Constructeurs & marques'
    :viewMode==='discovery'
     ?'Mode Découverte'
     :'Galerie photographique';

 const headerEyebrow=page==='Collections'
  ?'Collection personnelle'
  :viewMode==='chronology'
   ?'Axe chronologique · 1867 à aujourd’hui'
   :viewMode==='manufacturers'
    ?'Patrimoine industriel · Données sourcées'
    :'Fonds documentaire';

 const headerSubtitle=page==='Encyclopédie'&&viewMode==='chronology'
  ?'Classement par année de premier prototype ou exemplaire documenté ; les attestations annuelles ultérieures et les présentations restent signalées séparément.'
  :page==='Encyclopédie'&&viewMode==='manufacturers'
   ?'Les dates juridiques de fondation ou de dissolution restent explicitement marquées « Non documentée » lorsqu’aucune source primaire n’est enregistrée.'
   :undefined;

 const headerCount=page==='Encyclopédie'&&viewMode==='manufacturers'
  ?(inventory?.manufacturers?.length||0)
  :results.length;

 return (
  <>
   {page==='Collections'&&(
    <section className="collection-head">
     <p className="eyebrow"><span className="eyebrow-rule" aria-hidden="true"/>VOTRE GARAGE PERSONNEL</p>
     <h1>Les motos qui<br/>vous ressemblent<span>.</span></h1>
     <div className="collection-tabs">
      {[...Object.keys(collections),'Récemment consultées'].map(c=>(
       <button
        type="button"
        key={c}
        className={collection===c?'selected':''}
        onClick={()=>setCollection(c)}
       >
        {c}
        <small>{c==='Récemment consultées'?recent.length:(collections[c]?.length||0)}</small>
       </button>
      ))}
      <button type="button" onClick={()=>setCreatingCol(v=>!v)}>
       <Plus size={15}/> Créer une collection
      </button>
     </div>
     {creatingCol&&(
      <form className="collection-create-form" onSubmit={handleCreateSubmit}>
       <input
        type="text"
        value={newColName}
        onChange={e=>setNewColName(e.target.value)}
        placeholder="Nom de la nouvelle collection…"
        aria-label="Nom de la nouvelle collection"
        autoFocus
       />
       <HelpTooltip text="Donnez un nom court (ex. « Motos anglaises » ou « À voir au musée »). La liste est conservée sur votre appareil."/>
       <button type="submit" className="btn-primary">Enregistrer</button>
       <button type="button" className="btn-secondary" onClick={()=>{setCreatingCol(false);setNewColName('');}}>Annuler</button>
      </form>
     )}
    </section>
   )}

   <section className="catalogue">
    <SectionHeader
     eyebrow={headerEyebrow}
     title={headerTitle}
     count={page==='Encyclopédie'&&viewMode==='chronology'?undefined:headerCount}
     subtitle={headerSubtitle}
     right={
      page==='Encyclopédie'&&(
       <div className="view-switch" role="group" aria-label="Mode d’exploration">
        <button type="button" className={viewMode==='grid'?'selected':''} onClick={()=>setViewMode('grid')}>
         <Grid2X2 size={14}/> Galerie
        </button>
        <button type="button" className={viewMode==='discovery'?'selected':''} onClick={()=>setViewMode('discovery')}>
         <Layers size={14}/> Découverte
        </button>
        <button type="button" className={viewMode==='chronology'?'selected':''} onClick={()=>setViewMode('chronology')}>
         <Clock size={14}/> Chronologie
        </button>
        <button type="button" className={viewMode==='manufacturers'?'selected':''} onClick={()=>setViewMode('manufacturers')}>
         <Factory size={14}/> Constructeurs
        </button>
        <HelpTooltip text="Changez la présentation : Galerie (grille photo), Découverte (plein écran au clavier ou balayage), Chronologie (par année) ou Constructeurs (par marque)."/>
       </div>
      )
     }
    />

    {(page==='Collections'||viewMode==='grid'||viewMode==='discovery')&&(
     <ContextualGuide
      id={page==='Collections'?'collections':'catalogue'}
      title={page==='Collections'?'Gérer vos collections personnelles':'Filtrer et explorer le catalogue'}
      description={
       page==='Collections'
        ?'Vos favoris, listes personnalisées et consultations récentes restent stockés localement sur cet appareil, même hors ligne.'
        :'Utilisez les onglets de catégorie, la recherche instantanée ou le bouton « Filtres » pour croiser marque, pays, époque et statut historique.'
      }
      tips={
       page==='Collections'
        ?[
         'Cliquez sur « Créer une collection » pour ranger vos motos par thème.',
         'Ouvrez une fiche pour l’ajouter ou la retirer d’une liste.'
        ]
        :[
         'En mode Découverte, utilisez les flèches du clavier ou glissez horizontalement sur mobile.',
         'Le tri par défaut met en avant les fiches vérifiées et illustrées.'
        ]
      }
     />
    )}

    {page==='Encyclopédie'&&viewMode==='chronology'?(
     <ChronologyView
      data={data}
      inventory={inventory}
      initialPeriod={chronologyPeriod}
      onOpenVehicle={onOpenVehicle}
     />
    ):page==='Encyclopédie'&&viewMode==='manufacturers'?(
     <ManufacturersDirectory
      inventory={inventory}
      data={data}
      favorites={favorites}
      selectedMakerId={selectedMakerId}
      onSelectMaker={setSelectedMakerId}
      onOpenVehicle={onOpenVehicle}
      onToggleFavorite={onToggleFavorite}
      onOpenInventoryMakers={onOpenInventoryMakers}
     />
    ):(
     <>
      <div className="toolbar">
       <div className="categories" role="tablist" aria-label="Catégories de machines">
        {CATEGORIES.map(c=>(
         <button
          type="button"
          key={c}
          className={cat===c?'selected':''}
          onClick={()=>setCat(c)}
         >
          {c}
         </button>
        ))}
       </div>
       <button
        type="button"
        className={`filter-button ${filtersOpen?'selected':''}`}
        aria-expanded={filtersOpen}
        onClick={()=>setFiltersOpen(f=>!f)}
       >
        <SlidersHorizontal size={15}/>
        <span>Filtres</span>
        {activeFiltersCount>0&&<b aria-label={`${activeFiltersCount} filtre(s) actif(s)`}>({activeFiltersCount})</b>}
       </button>
      </div>

      <div className="search-row">
       <Search size={18} aria-hidden="true"/>
       <input
        ref={searchInputRef}
        type="search"
        value={query}
        onChange={e=>setQuery(e.target.value)}
        placeholder="Une marque, un modèle, une motorisation, une année…"
        aria-label="Rechercher une moto"
        list="suggestions"
       />
       <datalist id="suggestions">
        {data.map(m=><option key={m.id} value={`${m.brand} ${m.model}`}/>)}
       </datalist>
       {query&&(
        <button type="button" aria-label="Effacer la recherche" onClick={()=>setQuery('')}>
         <X size={16}/>
        </button>
       )}
       <HelpTooltip text="Recherche tolérante aux fautes de frappe dans les marques, modèles, années, motorisations et noms historiques."/>
       <span>1867 — AUJOURD’HUI</span>
      </div>

      {filtersOpen&&(
       <div className="filter-panel">
        <label>
         <span className="mp-label-row">
          Marque
          <HelpTooltip text="Limite les résultats au constructeur ou à la marque commerciale choisie."/>
         </span>
         <select aria-label="Toutes les marques" value={brand} onChange={e=>setBrand(e.target.value)}>
          <option value="">Toutes les marques</option>
          {brandsList.map(o=><option key={o} value={o}>{o}</option>)}
         </select>
        </label>
        <label>
         <span className="mp-label-row">
          Pays
          <HelpTooltip text="Filtre les motos selon leur pays d’origine documenté."/>
         </span>
         <select aria-label="Tous les pays" value={country} onChange={e=>setCountry(e.target.value)}>
          <option value="">Tous les pays</option>
          {countriesList.map(o=><option key={o} value={o}>{o}</option>)}
         </select>
        </label>
        <label>
         <span className="mp-label-row">
          Époque
          <HelpTooltip text="Sélectionne une période historique précise (1867–1958) ou uniquement les fiches sans date de construction confirmée."/>
         </span>
         <select aria-label="Toutes les époques" value={era} onChange={e=>setEra(e.target.value)}>
          <option value="">Toutes les époques</option>
          {ERA_OPTIONS.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
         </select>
        </label>
        <label>
         <span className="mp-label-row">
          Statut historique
          <HelpTooltip text="Distingue les motos produites en série, les séries limitées, les prototypes construits et les projets expérimentaux."/>
         </span>
         <select aria-label="Tous les statuts" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
          <option value="">Tous les statuts</option>
          {STATUS_OPTIONS.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
         </select>
        </label>
        <label>
         <span className="mp-label-row">
          Tri
          <HelpTooltip text="Choisissez l’ordre d’affichage : sélection vérifiée, ordre chronologique (ancien ou récent), alphabétique ou ordre brut."/>
         </span>
         <select aria-label="Ordre d’affichage" value={sortBy} onChange={e=>setSortBy(e.target.value)}>
          <option value="curated">Sélection vérifiée &amp; illustrée</option>
          <option value="year-asc">Chronologique croissant</option>
          <option value="year-desc">Chronologique décroissant</option>
          <option value="alpha">Alphabétique (marque / modèle)</option>
          <option value="default">Ordre brut du catalogue</option>
         </select>
        </label>
        <button type="button" className="filter-reset" onClick={resetFilters}>
         <RotateCcw size={14}/> Réinitialiser
        </button>
       </div>
      )}

      {results.length===0?(
       <EmptyState
        icon={Compass}
        title={page==='Collections'?'Votre prochaine pièce vous attend.':'Aucune machine sur cette route.'}
        description={page==='Collections'?'Enregistrez une machine depuis son dossier pour la retrouver ici hors ligne.':'Essayez une autre recherche ou modifiez les critères de filtrage.'}
        actionLabel="Explorer les motos"
        onAction={()=>{resetFilters();if(page==='Collections')onNavigateDiscover();}}
       />
      ):page==='Encyclopédie'&&viewMode==='discovery'?(
       <div
        className="discovery"
        onTouchStart={e=>{touchStartX.current=e.touches[0].clientX;}}
        onTouchEnd={e=>{
         const delta=e.changedTouches[0].clientX-touchStartX.current;
         if(Math.abs(delta)>50)stepCarousel(delta<0?1:-1);
        }}
       >
        <Photo m={featured} className="discovery-image" eager/>
        <div className="discovery-shade"/>
        <PhotoCredit photo={featured.photo} className="discovery-credit"/>
        <span className="discovery-count">DÉCOUVERTE / {(carouselIndex%results.length)+1} SUR {results.length}</span>
        <button
         type="button"
         className="discovery-heart icon-btn"
         aria-label={favorites.includes(featured.id)?'Retirer des favoris':'Ajouter aux favoris'}
         onClick={()=>onToggleFavorite(featured)}
        >
         <Heart size={19} fill={favorites.includes(featured.id)?'currentColor':'none'}/>
        </button>
        <div className="discovery-caption">
         <p>{featured.brand} · {featured.dateLabel}</p>
         <h2>{featured.model}</h2>
         <button type="button" onClick={()=>onOpenVehicle(featured)}>
          Ouvrir le dossier <ArrowUpRight size={17}/>
         </button>
        </div>
        <div className="discovery-controls">
         <button type="button" aria-label="Moto précédente" onClick={()=>stepCarousel(-1)}>
          <ArrowLeft size={18}/>
         </button>
         <span>Flèches clavier ou balayage horizontal</span>
         <button type="button" aria-label="Moto suivante" onClick={()=>stepCarousel(1)}>
          <ArrowRight size={18}/>
         </button>
        </div>
       </div>
      ):(
       <>
        <div className="moto-grid">
         {results.slice(0,limit).map((m,idx)=>(
          <BikeCard
           key={m.id}
           bike={m}
           featured={page==='Encyclopédie'&&results.length>=5&&idx%7===0}
           isFavorite={favorites.includes(m.id)}
           onOpen={onOpenVehicle}
           onToggleFavorite={onToggleFavorite}
          />
         ))}
        </div>
        <div ref={sentinelRef}/>
        {limit<results.length&&(
         <div style={{display:'flex',justifyContent:'center',marginTop:30}}>
          <button type="button" className="btn-secondary" onClick={()=>setLimit(n=>n+12)}>
           Afficher plus ({results.length-limit} restantes)
          </button>
         </div>
        )}
        <div className="catalogue-end">
         <span/>
         {Math.min(limit,results.length)} / {results.length} MACHINES AFFICHÉES
         <span/>
        </div>
       </>
      )}
     </>
    )}
   </section>
  </>
 );
}
