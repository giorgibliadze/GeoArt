'use client';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand-logo';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { getServices } from '@/lib/services';
import {LanguageSwitcher} from './language-switcher';
import {useLocale} from './locale-provider';
import {getDictionary,localePath} from '@/lib/i18n';
export function Header() {
 const locale=useLocale(),d=getDictionary(locale),services=getServices(locale);
 const [open,setOpen]=useState(false); const path=usePathname(); const button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{ const close=(e:KeyboardEvent)=>{if(e.key==='Escape' && open){setOpen(false);button.current?.focus();}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[open]);
 const links=[{href:'/',title:d.home},...services.map(s=>({href:`/${s.slug}`,title:s.title})),{href:'/#gallery',title:d.gallery},{href:'/#videos',title:d.videos}];
 return <header className="header"><div className="container header-inner"><Link href={localePath('/',locale)} aria-label={`GeoArt Construction — ${d.home}`} className="wordmark"><BrandLogo priority /></Link><button ref={button} className="menu-toggle" aria-expanded={open} aria-controls="main-navigation" aria-label={open?d.closeMenu:d.openMenu} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button><nav id="main-navigation" aria-label={d.navLabel} className={open?'navigation is-open':'navigation'}>{links.map(l=><Link key={l.href} href={localePath(l.href,locale)} aria-current={path===localePath(l.href,locale)?'page':undefined} onClick={()=>setOpen(false)}>{l.title}</Link>)}<Link className="nav-contact" href={localePath('/#contact',locale)} onClick={()=>setOpen(false)}>{d.contact} <ArrowUpRight size={15}/></Link><LanguageSwitcher onSelect={()=>setOpen(false)}/></nav></div></header>;
}
