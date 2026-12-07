'use client';
import Link from 'next/link';
import {useSyncExternalStore} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {getDictionary,localeFromPathname,localePath,locales,type Locale} from '@/lib/i18n';

function subscribe(listener:()=>void){
 window.addEventListener('hashchange',listener);
 window.addEventListener('popstate',listener);
 return ()=>{window.removeEventListener('hashchange',listener);window.removeEventListener('popstate',listener);};
}
function browserLocation(){return window.location.pathname+window.location.search+window.location.hash;}
function destination(current:string,locale:Locale){
 const url=new URL(current,'https://www.geoartconstruction.ge');
 // Translations share section IDs. Retain a fragment only if this page has it.
 if(url.hash){let id:string;try{id=decodeURIComponent(url.hash.slice(1));}catch{id='';}if(!id||!document.getElementById(id))url.hash='';}
 return localePath(url.pathname,locale)+url.search+url.hash;
}
export function LanguageSwitcher({onSelect}:{onSelect:()=>void}){
 const pathname=usePathname(),router=useRouter(),locale=localeFromPathname(pathname);
 const current=useSyncExternalStore(subscribe,browserLocation,()=>pathname);
 const d=getDictionary(locale);
 return <div className="language-switch" role="group" aria-label={d.language}>{locales.map(language=><Link key={language} href={typeof document==='undefined'?localePath(current,language):destination(current,language)} lang={language} hrefLang={language} aria-current={locale===language?'true':undefined} onClick={event=>{
  const href=destination(browserLocation(),language);
  // Also keep native new-tab/modifier-click navigation on the same URL.
  event.currentTarget.href=href;
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();onSelect();
  if(href===browserLocation())return;
  router.push(href);
 }}>{language.toUpperCase()}</Link>)}</div>;
}
