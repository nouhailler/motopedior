import React,{createContext,useCallback,useContext,useEffect,useId,useRef,useState} from 'react';
import {HelpCircle,Lightbulb,X} from 'lucide-react';

const TOOLTIPS_KEY='motopedia-tooltips-enabled';
const GUIDES_KEY='motopedia-guides-dismissed';

function readBool(key,fallback){
 try{
  const v=window.localStorage.getItem(key);
  return v===null?fallback:v==='true';
 }catch{
  return fallback;
 }
}

function readGuides(){
 try{
  const raw=window.localStorage.getItem(GUIDES_KEY);
  const parsed=raw?JSON.parse(raw):[];
  return Array.isArray(parsed)?parsed:[];
 }catch{
  return [];
 }
}

const HelpContext=createContext({
 tooltipsEnabled:true,
 setTooltipsEnabled:()=>{},
 dismissedGuides:[],
 dismissGuide:()=>{},
 resetGuides:()=>{}
});

export function HelpProvider({children}){
 const [tooltipsEnabled,setTooltipsEnabledState]=useState(()=>readBool(TOOLTIPS_KEY,true));
 const [dismissedGuides,setDismissedGuides]=useState(()=>readGuides());

 const setTooltipsEnabled=useCallback(next=>{
  setTooltipsEnabledState(prev=>{
   const val=typeof next==='function'?next(prev):next;
   try{window.localStorage.setItem(TOOLTIPS_KEY,val?'true':'false');}catch{}
   return val;
  });
 },[]);

 const dismissGuide=useCallback(id=>{
  setDismissedGuides(prev=>{
   if(prev.includes(id))return prev;
   const next=[...prev,id];
   try{window.localStorage.setItem(GUIDES_KEY,JSON.stringify(next));}catch{}
   return next;
  });
 },[]);

 const resetGuides=useCallback(()=>{
  setDismissedGuides([]);
  try{window.localStorage.removeItem(GUIDES_KEY);}catch{}
 },[]);

 return (
  <HelpContext.Provider value={{tooltipsEnabled,setTooltipsEnabled,dismissedGuides,dismissGuide,resetGuides}}>
   {children}
  </HelpContext.Provider>
 );
}

export function useHelp(){
 return useContext(HelpContext);
}

export function HelpTooltip({text,label='Aide sur ce champ',align='auto'}){
 const {tooltipsEnabled}=useHelp();
 const [open,setOpen]=useState(false);
 const [coords,setCoords]=useState({placement:'top',shiftX:0});
 const triggerRef=useRef(null);
 const wrapRef=useRef(null);
 const skipClickToggleRef=useRef(false);
 const tipId=useId();

 const updatePosition=useCallback(()=>{
  const el=triggerRef.current;
  if(!el)return;
  const r=el.getBoundingClientRect();
  const vw=window.innerWidth;
  const placement=r.top<120?'bottom':'top';
  let shiftX=0;
  const estHalf=130;
  const centerX=r.left+r.width/2;
  if(centerX-estHalf<12)shiftX=12-(centerX-estHalf);
  else if(centerX+estHalf>vw-12)shiftX=(vw-12)-(centerX+estHalf);
  if(align==='left')shiftX=Math.min(shiftX,-40);
  if(align==='right')shiftX=Math.max(shiftX,40);
  setCoords({placement,shiftX});
 },[align]);

 useEffect(()=>{
  if(!open)return undefined;
  updatePosition();
  const onDocClick=e=>{
   if(!wrapRef.current?.contains(e.target))setOpen(false);
  };
  const onKey=e=>{
   if(e.key==='Escape')setOpen(false);
  };
  document.addEventListener('pointerdown',onDocClick);
  document.addEventListener('keydown',onKey);
  window.addEventListener('resize',updatePosition);
  return ()=>{
   document.removeEventListener('pointerdown',onDocClick);
   document.removeEventListener('keydown',onKey);
   window.removeEventListener('resize',updatePosition);
  };
 },[open,updatePosition]);

 if(!tooltipsEnabled||!text)return null;

 return (
  <span
   ref={wrapRef}
   className="mp-tooltip-wrap"
   onMouseEnter={()=>{
    updatePosition();
    if(!open)skipClickToggleRef.current=true;
    setOpen(true);
   }}
   onMouseLeave={()=>{
    skipClickToggleRef.current=false;
    setOpen(false);
   }}
  >
   <button
    ref={triggerRef}
    type="button"
    className="mp-tooltip-trigger"
    aria-label={label}
    aria-expanded={open}
    aria-describedby={open?tipId:undefined}
    onClick={e=>{
     e.preventDefault();
     e.stopPropagation();
     updatePosition();
     if(skipClickToggleRef.current){
      skipClickToggleRef.current=false;
      setOpen(true);
      return;
     }
     setOpen(v=>!v);
    }}
    onFocus={()=>{
     updatePosition();
     if(!open)skipClickToggleRef.current=true;
     setOpen(true);
    }}
    onBlur={()=>{
     skipClickToggleRef.current=false;
     setOpen(false);
    }}
   >
    <HelpCircle size={13} aria-hidden="true"/>
   </button>
   {open&&(
    <span
     id={tipId}
     role="tooltip"
     className={`mp-tooltip-popover is-${coords.placement}`}
     style={{transform:`translateX(calc(-50% + ${coords.shiftX}px))`}}
    >
     {text}
    </span>
   )}
  </span>
 );
}

export function ContextualGuide({id,title,description,tips=[]}){
 const {dismissedGuides,dismissGuide}=useHelp();
 if(dismissedGuides.includes(id))return null;

 return (
  <aside className="contextual-guide" aria-label={`Guide contextuel : ${title}`}>
   <div className="contextual-guide-icon" aria-hidden="true">
    <Lightbulb size={16}/>
   </div>
   <div className="contextual-guide-body">
    <strong>{title}</strong>
    <p>{description}</p>
    {tips.length>0&&(
     <ul>
      {tips.map((tip,idx)=><li key={idx}>{tip}</li>)}
     </ul>
    )}
   </div>
   <button
    type="button"
    className="contextual-guide-dismiss"
    onClick={()=>dismissGuide(id)}
    aria-label={`Masquer le guide « ${title} »`}
    title="Masquer ce guide (réaffichable depuis les paramètres)"
   >
    <X size={15} aria-hidden="true"/>
    <span>Compris</span>
   </button>
  </aside>
 );
}
