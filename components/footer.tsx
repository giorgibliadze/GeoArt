'use client';
import {useLocale} from './locale-provider';
import {getDictionary,localePath} from '@/lib/i18n';
import { BrandLogo } from '@/components/brand-logo';
import Link from 'next/link';
import { getServices } from '@/lib/services';
import { contacts } from '@/lib/config';
export function Footer(){const locale=useLocale(),d=getDictionary(locale),services=getServices(locale);return <footer className="footer"><div className="container footer-top"><Link className="wordmark" href={localePath('/',locale)}><BrandLogo /></Link><p>{d.footer.lines[0]}<br/>{d.footer.lines[1]}</p><nav className="footer-links" aria-label={d.servicesLabel}>{services.map(service=><Link key={service.slug} href={localePath(`/${service.slug}`,locale)}>{service.title}</Link>)}</nav><div className="footer-links">{contacts.map(c=><a key={c.href} href={c.href} {...(c.label==='Facebook'?{target:'_blank',rel:'noopener noreferrer'}:{})}>{c.label}</a>)}</div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} GeoArt Construction</span><span>{d.footer.tagline}</span></div></footer>}
