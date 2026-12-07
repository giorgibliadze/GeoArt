import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { siteUrl } from '@/lib/config';
import './globals.css';
const georgian=localFont({src:'../public/fonts/noto-georgian.ttf',variable:'--font-georgian',display:'swap'});
export const metadata:Metadata={metadataBase:siteUrl,title:{default:'GeoArt Construction — იდეიდან მშენებლობამდე',template:'%s | GeoArt Construction'},description:'მშენებლობა, კონსტრუქციული პროექტირება, არქიტექტურა და სამშენებლო დოკუმენტაციის მომზადება.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ka"><body className={georgian.variable}><a className="skip-link" href="#main">მთავარ შინაარსზე გადასვლა</a><Header/>{children}<Footer/></body></html>}
