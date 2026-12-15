import React from 'react';
import {Check,Compass} from 'lucide-react';

export function SectionHeader({eyebrow,title,count,subtitle,right}){
 return (
  <div className="section-title">
   <div>
    {eyebrow&&<p className="eyebrow"><span className="eyebrow-rule" aria-hidden="true"/>{eyebrow}</p>}
    <h2>
     {title}
     {count!==undefined&&<span className="section-count tabular-nums">{String(count).padStart(2,'0')}</span>}
    </h2>
    {subtitle&&<p className="section-sub">{subtitle}</p>}
   </div>
   {right}
  </div>
 );
}

export function VehicleStatusLine({vehicle}){
 const hv=vehicle?.historyVehicle;
 if(!hv)return null;
 const statusMap={
  prototype:{label:'Prototype construit',cls:'is-prototype'},
  experimental:{label:'Machine expérimentale',cls:'is-prototype'},
  limited_production:{label:'Série limitée',cls:''},
  production:{label:'Modèle de série',cls:''},
  pre_production:{label:'Présérie',cls:'is-prototype'},
  concept:{label:'Concept non construit',cls:'is-prototype'},
  unconfirmed:{label:'À documenter',cls:''}
 };
 const relTypes={
  variant_of:'Variante',
  competition_version_of:'Version compétition',
  reissue_of:'Réédition',
  successor_of:'Successeur'
 };
 const rel=hv.relationships?.find(r=>relTypes[r.type]);
 const info=statusMap[hv.historical_status]||{label:hv.historical_status,cls:''};
 return (
  <span className={`status-text ${rel?'is-variant':info.cls}`}>
   {info.label}{rel?` · ${relTypes[rel.type]}`:''}
  </span>
 );
}

export function EmptyState({icon:Icon=Compass,title,description,actionLabel,onAction}){
 return (
  <div className="empty">
   <Icon size={32} aria-hidden="true"/>
   <h3>{title}</h3>
   {description&&<p>{description}</p>}
   {actionLabel&&onAction&&<button className="btn-primary" type="button" onClick={onAction}>{actionLabel}</button>}
  </div>
 );
}

export function NoticeToast({notice}){
 if(!notice)return null;
 return <div className="toast" role="status" aria-live="polite"><Check size={17} aria-hidden="true"/><span>{notice}</span></div>;
}
