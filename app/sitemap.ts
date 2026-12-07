import type {MetadataRoute} from 'next';
import {siteUrl} from '@/lib/config';
import {publishedProjects,serviceSlugs} from '@/lib/projects';
import {locales,localePath,languageAlternates} from '@/lib/i18n';
export default function sitemap():MetadataRoute.Sitemap{return ['/',...serviceSlugs.map(s=>`/${s}`),...publishedProjects.map(p=>p.href)].flatMap(path=>locales.map(locale=>({url:new URL(localePath(path,locale),siteUrl).href,alternates:{languages:languageAlternates(path)},changeFrequency:'monthly' as const,priority:path==='/'?1:0.8})));}
