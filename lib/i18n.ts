import ka from './dictionaries/ka.json';
import en from './dictionaries/en.json';
import ru from './dictionaries/ru.json';
import type {Metadata} from 'next';
import {siteUrl} from './config';
export const locales=['ka','en','ru'] as const;
export const prefixedLocales=['en','ru'] as const;
export type PrefixedLocale=typeof prefixedLocales[number];
export function isPrefixedLocale(value:string):value is PrefixedLocale{return prefixedLocales.some(locale=>locale===value);}
export type Locale=typeof locales[number];
export type Dictionary=typeof ka;
const dictionaries:Record<Locale,Dictionary>={ka,en,ru};
export function getDictionary(locale:Locale='ka'){return dictionaries[locale];}
export function isLocale(value:string):value is Locale{return locales.some(l=>l===value);}
export function localeFromPathname(path:string):Locale{const segment=path.split('/')[1];return segment==='en'||segment==='ru'?segment:'ka';}
export function stripLocale(path:string){return path.replace(/^\/(en|ru)(?=\/|$)/,'')||'/';}
export function localePath(path:string,locale:Locale='ka'){
 const index=path.search(/[?#]/),pathname=index<0?path:path.slice(0,index),suffix=index<0?'':path.slice(index),base=stripLocale(pathname||'/');
 return (locale==='ka'?base:`/${locale}${base==='/'?'':base}`)+suffix;
}
export function languageAlternates(path:string){return {...Object.fromEntries(locales.map(l=>[l,new URL(localePath(path,l),siteUrl).href])),'x-default':new URL(localePath(path),siteUrl).href};}
export function pageMetadata(locale:Locale,path:string,title:string,description:string,isDemo=false):Metadata{return {verification:{google:process.env.GOOGLE_SITE_VERIFICATION?.trim()||undefined},openGraph:{type:'website',siteName:'GeoArt Construction',title:`${title} | GeoArt Construction`,description,url:new URL(localePath(path,locale),siteUrl).href,locale:{ka:'ka_GE',en:'en_US',ru:'ru_RU'}[locale],images:[{url:new URL('/images/architecture.jpg',siteUrl).href,alt:getDictionary(locale).homePage.heroAlt}]},title:{absolute:`${title} | GeoArt Construction`},description,alternates:{canonical:new URL(localePath(path,locale),siteUrl).href,languages:languageAlternates(path)},robots:{index:!isDemo,follow:true}};}
