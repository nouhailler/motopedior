import React from 'react';
import {Bookmark,Compass,Download,Grid2X2,Layers,Menu,Moon,Search,Sun} from 'lucide-react';
import {BrandLogo} from './BrandLogo.jsx';

const NAV_ITEMS=[
 {id:'Découvrir',label:'Découvrir',Icon:Compass},
 {id:'Encyclopédie',label:'Encyclopédie',Icon:Grid2X2},
 {id:'Collections',label:'Collections',Icon:Bookmark},
 {id:'Inventaire',label:'Inventaire',Icon:Layers}
];

export function Header({
 page,
 favoritesCount,
 theme,
 onToggleTheme,
 onNavigate,
 onQuickSearch,
 onOpenMenu,
 hasUpdate=false,
 isInstalled=true,
 onInstall
}){
 const isIvory=theme==='ivory';
 return (
  <>
   <header className="mp-header">
    <div className="header-left">
     <button
      type="button"
      className="header-menu-btn"
      aria-label="Ouvrir le menu principal"
      aria-haspopup="dialog"
      onClick={onOpenMenu}
      title="Menu par catégorie, paramètres et aide"
     >
      <Menu size={20} aria-hidden="true"/>
      {hasUpdate&&<span className="header-update-dot" aria-label="Mise à jour disponible"/>}
     </button>
     <a className="logo" href="#top" onClick={e=>{e.preventDefault();onNavigate('Découvrir');}}>
      <BrandLogo size={26}/>
     </a>
    </div>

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
       {id==='Collections'&&favoritesCount>0&&<span className="nav-count">{favoritesCount}</span>}
      </button>
     ))}
    </nav>

    <div className="header-actions">
     {!isInstalled&&onInstall&&(
      <button
       type="button"
       className="header-install-btn"
       onClick={onInstall}
       aria-label="Installer l’application MotoPedia"
       title="Ajouter MotoPedia à l’écran d’accueil"
      >
       <Download size={14} aria-hidden="true"/>
       <span>Installer</span>
      </button>
     )}
     <button
      type="button"
      className="theme-switch"
      onClick={onToggleTheme}
      aria-label={isIvory?'Basculer vers le thème Noir Musée':'Basculer vers le thème clair Ivoire d’Archive'}
      title={isIvory?'Passer au thème Noir Musée':'Passer au thème Ivoire d’Archive'}
     >
      {isIvory?<Moon size={14} aria-hidden="true"/>:<Sun size={14} aria-hidden="true"/>}
      <span>{isIvory?'Noir':'Ivoire'}</span>
     </button>
     <button
      type="button"
      className="header-icon-btn"
      aria-label="Rechercher dans l’encyclopédie"
      title="Recherche rapide"
      onClick={onQuickSearch}
     >
      <Search size={18}/>
     </button>
     <span className="header-divider" aria-hidden="true"/>
     <button
      type="button"
      className="my-garage"
      onClick={()=>onNavigate('Collections')}
      aria-label={`Mon garage (${favoritesCount} favoris)`}
      title="Ouvrir mes favoris et collections"
     >
      <Bookmark size={14} aria-hidden="true"/>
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
      <Icon size={18} aria-hidden="true"/>
      <span>{label}</span>
     </button>
    ))}
   </nav>
  </>
 );
}
