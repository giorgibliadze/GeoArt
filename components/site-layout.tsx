import {Analytics} from './analytics';
import {siteUrl,facebook} from '@/lib/config';
import localFont from 'next/font/local';
import {Header} from './header';
import {Footer} from './footer';
import {LocaleProvider} from './locale-provider';
import {getDictionary,type Locale} from '@/lib/i18n';
import '@/app/globals.css';
const font=localFont({src:'../public/fonts/noto-georgian.ttf',variable:'--font-georgian',display:'swap'});
export function SiteLayout({locale,children}:{locale:Locale;children:React.ReactNode}){return <html lang={locale}><body className={font.variable}><LocaleProvider locale={locale}><a className="skip-link" href="#main">{getDictionary(locale).skip}</a><Header/>{children}<Footer/></LocaleProvider><Analytics/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:'GeoArt Construction',url:siteUrl.href,logo:new URL('/brand/geoart-logo.png',siteUrl).href,telephone:'+995555901365',email:'info@geoartconstruction.ge',sameAs:[facebook]}).replace(/</g,'\\u003c')}}/></body></html>;}
