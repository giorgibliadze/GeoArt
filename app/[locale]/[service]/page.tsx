import {notFound} from 'next/navigation';
import {ServicePage} from '@/components/service-page';
import {getDictionary,pageMetadata,isLocale} from '@/lib/i18n';
import {serviceSlugs} from '@/lib/projects';
type Props={params:Promise<{locale:string;service:string}>};
export function generateStaticParams(){return serviceSlugs.map(service=>({service}));}
async function resolve(params:Props['params']){const {locale,service}=await params;if(!isLocale(locale))notFound();const item=getDictionary(locale).services.find(s=>s.slug===service);if(!item)notFound();return {locale,item};}
export async function generateMetadata({params}:Props){const {locale,item}=await resolve(params);return pageMetadata(locale,`/${item.slug}`,item.seoTitle,item.description);}
export default async function Page({params}:Props){const {locale,item}=await resolve(params);return <ServicePage service={item} locale={locale}/>;}
