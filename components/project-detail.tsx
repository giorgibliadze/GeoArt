import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowUpRight} from 'lucide-react';
import {getProject} from '@/lib/projects';
import {getDictionary,localePath,pageMetadata,type Locale} from '@/lib/i18n';
import {ProjectPhotos} from './project-photos';
export function findProject(service:string,slug:string,locale:Locale){const project=getProject(service,slug,locale);if(!project)notFound();return project;}
export function projectMetadata(service:string,slug:string,locale:Locale){const p=findProject(service,slug,locale);return pageMetadata(locale,`/projects/${service}/${slug}`,`${p.title} — ${getDictionary(locale).services.find(s=>s.slug===service)!.title}`,p.shortDescription,p.isDemo);}
export function ProjectDetail({service,slug,locale='ka'}:{service:string;slug:string;locale?:Locale}){const p=findProject(service,slug,locale),d=getDictionary(locale),category=d.services.find(s=>s.slug===service)!.title;return <main id="main" className="container project-detail"><div className="breadcrumb"><Link href={localePath('/',locale)}>{d.home}</Link><span>/</span><Link href={localePath(`/${service}`,locale)}>{category}</Link><span>/</span><span>{p.title}</span></div><div className="eyebrow">{category}</div>{p.isDemo&&<p className="project-demo-note">{d.demoProject}</p>}<h1>{p.title}</h1><p className="service-tagline">{p.shortDescription}</p><ProjectPhotos title={p.title} photos={[p.coverImage,...p.images]}/><div className="project-detail-actions"><Link className="secondary-button" href={localePath(`/${service}`,locale)}><ArrowLeft size={18}/>{category} — {d.back}</Link><Link className="button" href={localePath('/#contact',locale)}>{d.discuss}<ArrowUpRight size={19}/></Link></div></main>;}
