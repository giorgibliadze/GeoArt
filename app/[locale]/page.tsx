import {notFound} from 'next/navigation';
import {HomePage} from '@/components/home-page';
import {getDictionary,pageMetadata,isPrefixedLocale} from '@/lib/i18n';
type Props={params:Promise<{locale:string}>};
export async function generateMetadata({params}:Props){const {locale}=await params;if(!isPrefixedLocale(locale))notFound();const h=getDictionary(locale).homePage;return pageMetadata(locale,'/',h.seoTitle,h.description);}
export default async function Page({params}:Props){const {locale}=await params;if(!isPrefixedLocale(locale))notFound();return <HomePage locale={locale}/>;}
