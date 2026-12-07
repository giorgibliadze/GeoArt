import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/config';
import { publishedProjects } from '@/lib/projects';
import { services } from '@/lib/services';
export default function sitemap():MetadataRoute.Sitemap{return ['/',...services.map(s=>`/${s.slug}`),...publishedProjects.map(project=>project.href)].map(path=>({url:new URL(path,siteUrl).href,changeFrequency:'monthly',priority:path==='/'?1:0.8}))}
