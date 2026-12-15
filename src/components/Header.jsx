import React from 'react';
import {Bookmark,Compass,Grid2X2,Layers,Search} from 'lucide-react';

const NAV_ITEMS=[
 {id:'Découvrir',label:'Découvrir',Icon:Compass},
 {id:'Encyclopédie',label:'Encyclopédie',Icon:Grid2X2},
 {id:'Collections',label:'Collections',Icon:Bookmark},
 {id:'Inventaire',label:'Inventaire',Icon:Layers}
];

export function Header({page,favoritesCount,onNavigate,onQuickSearch}){
 return (
  <>
   <header className="mp-header">
    <a className="logo" href="#top" onClick={e=>{e.preventDefault();onNavigate('Découvrir');}}>
     moto<span>pedia</span><i>®</i>
    </a>
    <nav aria-label="Navigation principale">
     {NAV_ITEMS.map(({id,label})=>(
      <button
       key={id}
       type="button"
       className={page===id?'active':''}
       aria-current={page===id?'page':undefined}
       onClick={()=>onNavigate(id)}
      >
       {label}
       {id==='Collections'&&<span className="nav-count">{favoritesCount}</span>}
      </button>
     ))}
    </nav>
    <div className="header-actions">
     <button
      type="button"
      className="header-icon-btn"
      aria-label="Rechercher dans l’encyclopédie"
      onClick={onQuickSearch}
     >
      <Search size={19}/>
     </button>
     <span className="header-divider" aria-hidden="true"/>
     <button
      type="button"
      className="my-garage"
      onClick={()=>onNavigate('Collections')}
      aria-label={`Mon garage (${favoritesCount} favoris)`}
     >
      <Bookmark size={15} aria-hidden="true"/>
      <span className="garage-label">Mon garage</span>
      <span className="avatar">{favoritesCount}</span>
     </button>
    </div>
   </header>
   <nav className="mobile-nav" aria-label="Navigation mobile">
    {NAV_ITEMS.map(({id,label,Icon})=>(
     <button
      key={id}
      type="button"
      className={page===id?'active':''}
      aria-current={page===id?'page':undefined}
      onClick={()=>onNavigate(id)}
     >
      <Icon size={19} aria-hidden="true"/>
      <span>{label}</span>
     </button>
    ))}
   </nav>
  </>
 );
}
