import {notFound} from 'next/navigation';
import {isLocale} from '@/lib/i18n';
import {galleryProjects} from '@/lib/projects';
import {ProjectDetail,projectMetadata} from '@/components/project-detail';
type Props={params:Promise<{locale:string;service:string;slug:string}>};
export function generateStaticParams(){return galleryProjects.map(p=>({service:p.service,slug:p.slug}));}
export async function generateMetadata({params}:Props){const {locale,service,slug}=await params;if(!isLocale(locale))notFound();return projectMetadata(service,slug,locale);}
export default async function Page({params}:Props){const {locale,service,slug}=await params;if(!isLocale(locale))notFound();return <ProjectDetail service={service} slug={slug} locale={locale}/>;}
