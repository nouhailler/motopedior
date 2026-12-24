import React,{useEffect,useMemo,useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {Photo} from '../photos.jsx';
import {Reliability} from '../history/context.jsx';
import {constructionBounds} from '../history/domain.js';
import {EmptyState,VehicleStatusLine} from './ui.jsx';
import {ContextualGuide,HelpTooltip} from './HelpTooltip.jsx';

const PERIODS=[
 {id:'all',label:'Toutes les périodes',start:1867,end:9999},
 {id:'1867-1900',label:'1867–1900 · Pionniers',start:1867,end:1900},
 {id:'1901-1910',label:'1901–1910',start:1901,end:1910},
 {id:'1911-1920',label:'1911–1920',start:1911,end:1920},
 {id:'1921-1930',label:'1921–1930',start:1921,end:1930},
 {id:'1931-1936',label:'1931–1936',start:1931,end:1936},
 {id:'1937-1945',label:'1937–1945',start:1937,end:1945},
 {id:'1946-1952',label:'1946–1952',start:1946,end:1952},
 {id:'1953-1958',label:'1953–1958',start:1953,end:1958},
 {id:'unknown',label:'Construction non datée',start:null,end:null}
];

export function ChronologyView({data,inventory,initialPeriod='all',onOpenVehicle}){
 const [periodId,setPeriodId]=useState(initialPeriod||'all');

 useEffect(()=>{
  setPeriodId(initialPeriod||'all');
 },[initialPeriod]);

 const {yearGroups,undated,decades,batchByYear}=useMemo(()=>{
  const groups=new Map();
  const undatedList=[];
  const attestations=inventory?.construction_attestations||[];
  const batches=inventory?.research_batches||[];
  const batchMap=new Map();
  for(const b of batches){
   if(b.start===b.end)batchMap.set(b.start,b);
  }

  for(const bike of data){
   const hv=bike.historyVehicle;
   const bounds=hv?constructionBounds(hv):null;
   const y=bounds?.start??bike.year;
   if(y===null){
    undatedList.push(bike);
    continue;
   }
   if(!groups.has(y))groups.set(y,{year:y,machines:[],attestations:[]});
   groups.get(y).machines.push({bike,kind:'construction'});
  }

  for(const a of attestations){
   if(!a.verified||!a.date?.year)continue;
   const y=a.date.year;
   const bike=data.find(m=>m.id===a.vehicle_id);
   if(!bike)continue;
   if(!groups.has(y))groups.set(y,{year:y,machines:[],attestations:[]});
   if(!groups.get(y).machines.some(x=>x.bike.id===bike.id)){
    groups.get(y).attestations.push({bike,attestation:a});
   }
  }

  const sorted=[...groups.values()].sort((a,b)=>a.year-b.year);
  const decadeSet=[...new Set(sorted.map(g=>Math.floor(g.year/10)*10))];
  return {yearGroups:sorted,undated:undatedList,decades:decadeSet,batchByYear:batchMap};
 },[data,inventory]);

 const activePeriod=PERIODS.find(p=>p.id===periodId)||PERIODS[0];

 const visibleGroups=useMemo(()=>{
  if(periodId==='unknown')return [];
  if(periodId==='all')return yearGroups;
  return yearGroups.filter(g=>g.year>=activePeriod.start&&g.year<=activePeriod.end);
 },[yearGroups,periodId,activePeriod]);

 const showUndated=periodId==='all'||periodId==='unknown';

 return (
  <section className="chronology-shell" aria-label="Exploration chronologique">
   <ContextualGuide
    id="chronology"
    title="Parcourir la chronologie"
    description="Chaque machine est classée à l’année de son premier prototype ou exemplaire construit documenté. Les continuités ultérieures apparaissent sous le libellé « Attestation »."
    tips={[
     'Utilisez la barre de périodes pour isoler une époque (ex. 1946–1952 ou 1953–1958).',
     'Cliquez sur une décennie pour sauter directement à la première année correspondante.'
    ]}
   />

   <div className="chronology-period-bar" role="group" aria-label="Filtrer par grande période">
    {PERIODS.map(p=>(
     <button
      key={p.id}
      type="button"
      className={periodId===p.id?'selected':''}
      onClick={()=>setPeriodId(p.id)}
     >
      {p.label}
     </button>
    ))}
    <HelpTooltip text="Filtrez la frise sur une grande tranche historique ou isolez les fiches dont la date de construction reste à confirmer."/>
   </div>

   {periodId!=='unknown'&&decades.length>0&&(
    <div className="decade-rail" aria-label="Accès rapide par décennie">
     <span className="decade-rail-label">
      Décennies
      <HelpTooltip text="Raccourcis pour faire défiler rapidement la frise jusqu’à la décennie choisie."/>
     </span>
     {decades.map(dec=>{
      const targetYear=yearGroups.find(g=>Math.floor(g.year/10)*10===dec&&visibleGroups.includes(g))?.year;
      if(!targetYear)return null;
      return (
       <button
        key={dec}
        type="button"
        onClick={()=>document.getElementById(`year-${targetYear}`)?.scrollIntoView({behavior:'smooth',block:'start'})}
       >
        {dec}
       </button>
      );
     })}
    </div>
   )}

   {visibleGroups.map(group=>{
    const batch=batchByYear.get(group.year);
    return (
     <div className="timeline-year-group" key={group.year} id={`year-${group.year}`}>
      <div className="timeline-year-rail">
       <h3>{group.year}</h3>
       <p>
        {group.machines.length} {group.machines.length>1?'constructions':'construction'}
        {group.attestations.length>0?` · ${group.attestations.length} continuité${group.attestations.length>1?'s':''} attestée${group.attestations.length>1?'s':''}`:''}
        {batch?` · ${batch.references.length} références examinées`:''}
       </p>
      </div>

      <div className="timeline-items">
       {group.machines.map(({bike})=>(
        <button
         key={bike.id}
         type="button"
         className="timeline-plate"
         onClick={()=>onOpenVehicle(bike)}
        >
         <div className="timeline-plate-media">
          <Photo m={bike}/>
         </div>
         <div className="timeline-plate-body">
          <small>{bike.brand} · {bike.country}</small>
          <strong>{bike.model}</strong>
          <div className="timeline-plate-meta">
           <VehicleStatusLine vehicle={bike}/>
           {bike.historyVehicle&&<Reliability level={bike.historyVehicle.confidence.global}/>}
          </div>
         </div>
        </button>
       ))}
       {group.attestations.map(({bike,attestation})=>(
        <button
         key={`att-${attestation.id}`}
         type="button"
         className="timeline-plate"
         onClick={()=>onOpenVehicle(bike)}
        >
         <div className="timeline-plate-media">
          <Photo m={bike}/>
         </div>
         <div className="timeline-plate-body">
          <small>{bike.brand} · Continuité {attestation.date.year}</small>
          <strong>{bike.model}</strong>
          <div className="timeline-plate-meta">
           <span>Attestation {attestation.date.year}</span>
           <Reliability level={attestation.confidence}/>
          </div>
         </div>
        </button>
       ))}
      </div>
     </div>
    );
   })}

   {showUndated&&undated.length>0&&(
    <div className="timeline-year-group" id="year-unknown">
     <div className="timeline-year-rail">
      <h3 style={{fontSize:'1.75rem',lineHeight:1.15}}>Non datée</h3>
      <p>{undated.length} fiches conservées (présentation seule ou repère initial à vérifier)</p>
     </div>
     <div className="timeline-items">
      {undated.map(bike=>(
       <button
        key={bike.id}
        type="button"
        className="timeline-plate"
        onClick={()=>onOpenVehicle(bike)}
       >
        <div className="timeline-plate-media">
         <Photo m={bike}/>
        </div>
        <div className="timeline-plate-body">
         <small>{bike.brand} · {bike.dateLabel}</small>
         <strong>{bike.model}</strong>
         <div className="timeline-plate-meta">
          <VehicleStatusLine vehicle={bike}/>
          {bike.historyVehicle&&<Reliability level={bike.historyVehicle.confidence.global}/>}
         </div>
        </div>
       </button>
      ))}
     </div>
    </div>
   )}

   {!visibleGroups.length&&!(showUndated&&undated.length)&&(
    <EmptyState
     title="Aucune machine sur cette plage"
     description="Aucune construction datée ne figure pour cette sélection."
     actionLabel="Voir toutes les périodes"
     onAction={()=>setPeriodId('all')}
    />
   )}
  </section>
 );
}
