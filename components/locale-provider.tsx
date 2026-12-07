'use client';
import {createContext,useContext} from 'react';
import {localeFromPathname,type Locale} from '@/lib/i18n';
import {usePathname} from 'next/navigation';
const LocaleContext=createContext<Locale>('ka');
export function LocaleProvider({locale,children}:{locale:Locale;children:React.ReactNode}){return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;}
export function useLocale(){const initialLocale=useContext(LocaleContext);const pathname=usePathname();return pathname?localeFromPathname(pathname):initialLocale;}
