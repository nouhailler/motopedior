import React from 'react';

export function BrandEmblem({size=28,className=''}){
 return (
  <svg
   width={size}
   height={size}
   viewBox="0 0 64 64"
   fill="none"
   xmlns="http://www.w3.org/2000/svg"
   aria-hidden="true"
   className={className}
   style={{flexShrink:0}}
  >
   <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--mp-surface-2)" stroke="var(--mp-accent)" strokeOpacity="0.45" strokeWidth="1.5"/>
   <circle cx="32" cy="32" r="21" stroke="var(--mp-accent)" strokeWidth="2.2"/>
   <circle cx="32" cy="32" r="17.5" stroke="var(--mp-text)" strokeOpacity="0.2" strokeWidth="1"/>
   <g stroke="var(--mp-accent)" strokeWidth="1.4" strokeLinecap="round" opacity="0.7">
    <line x1="32" y1="11.5" x2="32" y2="15"/>
    <line x1="32" y1="49" x2="32" y2="52.5"/>
    <line x1="11.5" y1="32" x2="15" y2="32"/>
    <line x1="49" y1="32" x2="52.5" y2="32"/>
   </g>
   <path d="M18.5 41.5V22.5h5L32 34l8.5-11.5h5v19h-4.7V29.6L32 41.2l-8.8-11.6v11.9z" fill="var(--mp-text)"/>
   <circle cx="32" cy="46" r="1.6" fill="var(--mp-accent)"/>
   <line x1="24" y1="46" x2="29" y2="46" stroke="var(--mp-accent)" strokeWidth="1.2" strokeLinecap="round"/>
   <line x1="35" y1="46" x2="40" y2="46" stroke="var(--mp-accent)" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
 );
}

export function BrandLogo({size=28,showTagline=false}){
 return (
  <span className="brand-logo-wrap">
   <BrandEmblem size={size}/>
   <span className="brand-logo-text">
    <span className="logo-word">Moto<em>Pedia</em></span>
    {showTagline&&<small className="brand-logo-tag">Heritage Archive</small>}
   </span>
  </span>
 );
}
