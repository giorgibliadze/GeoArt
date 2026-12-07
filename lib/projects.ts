import construction from '@/data/projects/construction.json';
import structuralDesign from '@/data/projects/structural-design.json';
import architecture from '@/data/projects/architecture.json';
import documentation from '@/data/projects/documentation.json';
import {getDictionary, localePath, locales, type Locale} from './i18n';
export const serviceSlugs=['construction','structural-design','architecture','documentation'] as const;
export type ServiceSlug=typeof serviceSlugs[number];
export type ProjectImage={src:string;alt:string};
export type Project={slug:string;title:string;shortDescription:string;isDemo?:boolean;coverImage:ProjectImage;images:ProjectImage[]};
export type GalleryProject=Project & {service:ServiceSlug;categories:string[];href:string};
export type ProjectCategory=string;
type Translation={title:string;shortDescription:string;coverImageAlt:string;imageAlts:string[]};
type RecordData={slug:string;isDemo?:boolean;coverImage:{src:string};images:{src:string}[];translations:Record<Locale,Translation>};
const sources:Record<ServiceSlug,RecordData[]>={construction,'structural-design':structuralDesign,architecture,documentation};
for(const service of serviceSlugs){
 const seen=new Set<string>();
 for(const p of sources[service]){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)||seen.has(p.slug))throw new Error(`Invalid project slug: ${service}/${p.slug}`);
  seen.add(p.slug);
  for(const image of [p.coverImage,...p.images])if(!image.src.startsWith(`/projects/${service}/${p.slug}/`)||image.src.includes('..'))throw new Error(`Invalid project image: ${image.src}`);
  for(const locale of locales){const t=p.translations[locale];if(!t?.title.trim()||!t.shortDescription.trim()||!t.coverImageAlt.trim()||t.imageAlts.length!==p.images.length||t.imageAlts.some(alt=>!alt.trim()))throw new Error(`Incomplete ${locale} content: ${service}/${p.slug}`);}
 }
}
export function isServiceSlug(value:string):value is ServiceSlug{return serviceSlugs.some(s=>s===value);}
export function getServiceProjects(service:string,locale:Locale='ka'):Project[]{
 if(!isServiceSlug(service))return [];
 return sources[service].map(item=>{const t=item.translations[locale];return {slug:item.slug,isDemo:item.isDemo,title:t.title,shortDescription:t.shortDescription,coverImage:{src:item.coverImage.src,alt:t.coverImageAlt},images:item.images.map((image,i)=>({src:image.src,alt:t.imageAlts[i]}))};});
}
export function getProject(service:string,slug:string,locale:Locale='ka'){return getServiceProjects(service,locale).find(p=>p.slug===slug);}
export function getGalleryProjects(locale:Locale='ka'):GalleryProject[]{return serviceSlugs.flatMap(service=>getServiceProjects(service,locale).map(project=>({...project,service,categories:[getDictionary(locale).services.find(s=>s.slug===service)!.title],href:localePath(`/projects/${service}/${project.slug}`,locale)})));}
export const categoryNames=Object.fromEntries(getDictionary().services.map(s=>[s.slug,s.title])) as Record<ServiceSlug,string>;
export const projectCategories=serviceSlugs.map(s=>categoryNames[s]);
export const galleryProjects=getGalleryProjects();
export const hasGallery=galleryProjects.length>0;
export const publishedProjects=galleryProjects.filter(p=>!p.isDemo);
