import {getGalleryProjects} from '@/lib/projects';
import {getDictionary,type Locale} from '@/lib/i18n';
import {ProjectCard} from './project-card';
export function ServiceProjects({service,locale='ka'}:{service:string;locale?:Locale}){const projects=getGalleryProjects(locale).filter(p=>p.service===service),d=getDictionary(locale);return <section className="gallery section service-projects" aria-labelledby="service-projects-heading"><div className="container"><div className="section-heading"><h2 id="service-projects-heading">{d.completedProjects}</h2></div>{projects.length?<div className="gallery-grid">{projects.map(p=><ProjectCard key={p.href} project={p} locale={locale}/>)}</div>:<p className="gallery-empty">{d.emptyCategory}</p>}</div></section>;}
