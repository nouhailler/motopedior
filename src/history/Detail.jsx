import React from 'react';
import {DATE_KEYS,DATE_LABELS,TECH_LABELS,MECHANICAL_LABELS,STATUS,GROUPS,SUBCATEGORIES,PROPULSIONS,USES,dateText,relatedLinks} from './domain.js';
import {Reliability,useHistory} from './context.jsx';

export function HistoricalDetail({vehicle,onDocumentation,onSelectVehicle}){
 const {inventory}=useHistory();
 if(!vehicle||!inventory)return null;
 const v=vehicle;
 const links=relatedLinks(v,inventory);
 const batchRefs=inventory.research_batches?.flatMap(b=>b.references.filter(r=>r.vehicle_id===v.id).map(r=>({...r,batch:b.title})))||[];
 const sources=v.source_ids.map(id=>inventory.sources.find(s=>s.id===id)).filter(Boolean);
 const attestations=inventory.construction_attestations?.filter(a=>a.vehicle_id===v.id)||[];

 const handleRelated=(e,targetId)=>{
  if(onSelectVehicle){
   e.preventDefault();
   onSelectVehicle(targetId);
  }
 };

 return (
  <section className="historical-detail" aria-label="Dossier documentaire complet">
   <div className="dossier-section">
    <h3 className="dossier-section-title">04 · Chronologie &amp; datation</h3>
    <div className="history-summary" style={{marginBottom:10}}>
     <Reliability level={v.confidence.dates}/>
     <span>{STATUS[v.historical_status]}</span>
     {v.specializations.map(u=><span key={u}>· {USES[u]}</span>)}
    </div>
    <p className="history-type">{GROUPS[v.category]} · {SUBCATEGORIES[v.subcategory]} · {PROPULSIONS[v.propulsion]}</p>
    {v.inventory_reference&&(
     <p className="history-note">Référence de la liste : {v.inventory_reference} · année proposée : {v.requested_year} (ne vaut pas date de construction vérifiée).</p>
    )}
    {batchRefs.map(r=>(
     <p className="history-note" key={r.batch+r.reference}>{r.batch} · réf. {r.reference} · année proposée {r.requested_year} : {r.note}</p>
    ))}
    {attestations.map(a=>(
     <article className="document-source" key={a.id}>
      <strong>{a.verified?'Construction également attestée en ':'Attestation à réviser pour '}{a.date.year}</strong>{' '}
      <Reliability level={a.confidence}/>
      <p>{a.note}</p>
      <p className="history-note">Cette preuve ne redéfinit pas le premier exemplaire et ne transpose pas ses caractéristiques techniques.</p>
      {a.source_ids.map(id=>{
       const s=inventory.sources.find(x=>x.id===id);
       return s&&<a href={s.url} key={id} target="_blank" rel="noreferrer">{s.title} ↗</a>;
      })}
     </article>
    ))}
    <details open>
     <summary>Ligne chronologique des six dates indépendantes <Reliability level={v.confidence.dates}/></summary>
     <ol className="chrono-rail">
      {DATE_KEYS.map(k=>{
       const d=v.dates[k];
       const isUnknown=d.precision==='unknown'||(!d.year&&!d.display);
       return (
        <li key={k} className={isUnknown?'is-unknown':''}>
         <div className="chrono-rail-head">
          <span>{DATE_LABELS[k]}</span>
          <strong>{dateText(d)}</strong>
         </div>
         {d.source_ids.length>0&&(
          <span className="claim-sources">
           {d.source_ids.map(id=>{
            const s=inventory.sources.find(x=>x.id===id);
            return s&&<a href={s.url} target="_blank" rel="noreferrer" key={id}>{s.organization||s.author} ↗</a>;
           })}
          </span>
         )}
         {d.note&&<small>{d.note}</small>}
        </li>
       );
      })}
      {v.presentation_date&&(
       <li>
        <div className="chrono-rail-head">
         <span>Présentation publique</span>
         <strong>{dateText(v.presentation_date)}</strong>
        </div>
        {v.presentation_date.note&&<small>{v.presentation_date.note}</small>}
       </li>
      )}
      {v.documented_construction&&(
       <li>
        <div className="chrono-rail-head">
         <span>Exemplaire documenté</span>
         <strong>{dateText(v.documented_construction)}</strong>
        </div>
        {v.documented_construction.note&&<small>{v.documented_construction.note}</small>}
       </li>
      )}
     </ol>
    </details>
   </div>

   <div className="dossier-section">
    <h3 className="dossier-section-title">05 · Caractéristiques techniques détaillées</h3>
    {v.justifications?.filter(j=>j.code==='scope_of_specifications').map((j,n)=>(
     <p className="history-note" key={'scope'+n}>{j.note}</p>
    ))}
    <details open>
     <summary>Fiche technique complète <Reliability level={v.confidence.technical}/></summary>
     <dl>
      {Object.entries(TECH_LABELS).map(([key,label])=>(
       <React.Fragment key={key}>
        <dt>{label}</dt>
        <dd>
         {v.technical[key]??'Inconnu'}
         {v.technical[key]!==null&&(
          <small>{v.evidence.filter(e=>e.field_path==='technical.'+key).some(e=>e.verified)?'Assertion documentaire disponible':'D · valeur initiale non vérifiée'}</small>
         )}
        </dd>
       </React.Fragment>
      ))}
     </dl>
    </details>
    {v.mechanical_details&&(
     <details>
      <summary>Moteur, transmission et équipements complémentaires</summary>
      <dl>
       {Object.entries(MECHANICAL_LABELS).map(([key,label])=>(
        <React.Fragment key={key}>
         <dt>{label}</dt>
         <dd>{v.mechanical_details[key]??'Inconnu'}</dd>
        </React.Fragment>
       ))}
      </dl>
     </details>
    )}
   </div>

   <div className="dossier-section">
    <h3 className="dossier-section-title">06 · Particularités, production &amp; évolutions</h3>
    {v.historical_manufacturer&&<p className="history-note">Fabricant historique : {v.historical_manufacturer}</p>}
    {v.justifications?.filter(j=>j.code==='candidate_only').map((j,n)=>(
     <p className="history-note" key={n}>{j.note}</p>
    ))}
    <details open>
     <summary>Production <Reliability level={v.confidence.production}/></summary>
     <dl>
      <dt>Exemplaires construits</dt><dd>{v.production.units_built??'Inconnu'}</dd>
      <dt>Pays de fabrication</dt><dd>{v.production.manufacturing_countries.join(', ')||'Inconnu'}</dd>
      <dt>Type de production</dt><dd>{v.production.type??'Inconnu'}</dd>
      <dt>Période</dt><dd>{v.production.period_note??'Non documentée'}</dd>
     </dl>
     {v.production.notes&&<p className="history-note">{v.production.notes}</p>}
    </details>
    <details open={links.length>0}>
     <summary>Modèles apparentés &amp; filiations ({links.length})</summary>
     {links.length?links.map((r,index)=>(
      <a className="related-link" href={`#moto=${r.target_id}`} key={index} onClick={e=>handleRelated(e,r.target_id)}>
       {inventory.vehicles.find(m=>m.id===r.target_id)?.name||r.target_id} · {r.type} ↗
      </a>
     )):<p className="history-note">Aucune relation documentée.</p>}
    </details>
   </div>

   <div className="dossier-section">
    <h3 className="dossier-section-title">07 · Sources &amp; références ({sources.length})</h3>
    <details open={sources.length>0}>
     <summary>Consulter les sources ({sources.length})</summary>
     {sources.map(s=>(
      <article className="document-source" key={s.id}>
       <Reliability level={s.reliability}/>{' '}
       <a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a>
       <small>{s.author||s.organization} · consultation {s.consulted_at?.slice(0,10)||'inconnue'}</small>
       <small>{s.confirmed_fields.filter(f=>f.startsWith(v.id+':')).join(' · ')||'Aucun champ déclaré confirmé pour cette fiche'}</small>
      </article>
     ))}
    </details>
   </div>

   <div className="dossier-section">
    <h3 className="dossier-section-title">08 · Niveau de confiance &amp; revue</h3>
    <div className="history-summary" style={{marginBottom:8}}>
     <Reliability level={v.confidence.global} label="Global"/>
     <Reliability level={v.confidence.dates} label="Dates"/>
     <Reliability level={v.confidence.technical} label="Technique"/>
     <Reliability level={v.confidence.production} label="Production"/>
    </div>
    <p className="history-note">
     {v.review.status==='verified'?'Fiche validée historiquement.':'Fiche non validée historiquement. Une photo ou une URL ne certifie pas les données techniques.'}
     {v.review.note?` Note : ${v.review.note}`:''}
    </p>
   </div>

   <div className="dossier-section">
    <h3 className="dossier-section-title">09 · Contradictions, incertitudes &amp; archives</h3>
    {v.historical_status==='unconfirmed'&&links.length>0&&(
     <div className="contradictions">
      <strong>Autres modèles documentés liés à cette recherche</strong>
      {links.map((r,index)=>(
       <a className="related-link" href={`#moto=${r.target_id}`} key={index} onClick={e=>handleRelated(e,r.target_id)}>
        {inventory.vehicles.find(m=>m.id===r.target_id)?.name||r.target_id} ↗
       </a>
      ))}
     </div>
    )}
    {v.contradictions.length>0?(
     <div className="contradictions">
      <strong>Contradictions conservées ({v.contradictions.length})</strong>
      {v.contradictions.map(c=>(
       <p key={c.id}>
        {c.description}{' '}
        <small>{c.status==='resolved'?'Résolue : '+c.resolution?.note:'À arbitrer — aucune valeur arbitraire retenue.'}</small>
       </p>
      ))}
     </div>
    ):(
     <p className="history-note">Aucune contradiction ouverte enregistrée sur cette fiche.</p>
    )}
    <details>
     <summary>Historique et données initiales conservées</summary>
     <p className="history-note">Les valeurs anciennes sont conservées ; elles ne constituent pas des faits vérifiés.</p>
     <pre>{JSON.stringify({legacy_dates:{year:v.legacy?.year??null,endYear:v.legacy?.endYear??null},events:v.history.map(h=>({at:h.at,action:h.action,note:h.note}))},null,2)}</pre>
    </details>
    <button type="button" className="history-doc-button" onClick={onDocumentation}>
     Gérer les sources et la vérification ↗
    </button>
   </div>
  </section>
 );
}
