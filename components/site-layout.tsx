import localFont from 'next/font/local';
import {Header} from './header';
import {Footer} from './footer';
import {LocaleProvider} from './locale-provider';
import {getDictionary,type Locale} from '@/lib/i18n';
import '@/app/globals.css';
const font=localFont({src:'../public/fonts/noto-georgian.ttf',variable:'--font-georgian',display:'swap'});
export function SiteLayout({locale,children}:{locale:Locale;children:React.ReactNode}){return <html lang={locale}><body className={font.variable}><LocaleProvider locale={locale}><a className="skip-link" href="#main">{getDictionary(locale).skip}</a><Header/>{children}<Footer/></LocaleProvider></body></html>;}
