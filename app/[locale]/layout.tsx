import {notFound} from 'next/navigation';
import {SiteLayout} from '@/components/site-layout';
import {isPrefixedLocale,prefixedLocales} from '@/lib/i18n';

// Only these URL prefixes exist. Georgian retains its unprefixed route group.
export const dynamicParams=false;
export function generateStaticParams(){return prefixedLocales.map(locale=>({locale}));}
export default async function Layout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){
 const {locale}=await params;
 if(!isPrefixedLocale(locale))notFound();
 return <SiteLayout locale={locale}>{children}</SiteLayout>;
}
