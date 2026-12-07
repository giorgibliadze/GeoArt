'use client';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand-logo';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { services } from '@/lib/services';
export function Header() {
 const [open,setOpen]=useState(false); const path=usePathname(); const button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{ const close=(e:KeyboardEvent)=>{if(e.key==='Escape' && open){setOpen(false);button.current?.focus();}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[open]);
 const links=[{href:'/',title:'მთავარი'},...services.map(s=>({href:`/${s.slug}`,title:s.title})),{href:'/#gallery',title:'გალერეა'},{href:'/#videos',title:'ვიდეოები'}];
 return <header className="header"><div className="container header-inner"><Link href="/" aria-label="GeoArt Construction — მთავარი" className="wordmark"><BrandLogo priority /></Link><button ref={button} className="menu-toggle" aria-expanded={open} aria-controls="main-navigation" aria-label={open?'მენიუს დახურვა':'მენიუს გახსნა'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button><nav id="main-navigation" aria-label="მთავარი ნავიგაცია" className={open?'navigation is-open':'navigation'}>{links.map(l=><Link key={l.href} href={l.href} aria-current={path===l.href?'page':undefined} onClick={()=>setOpen(false)}>{l.title}</Link>)}<Link className="nav-contact" href="/#contact" onClick={()=>setOpen(false)}>კონტაქტი <ArrowUpRight size={15}/></Link></nav></div></header>;
}
