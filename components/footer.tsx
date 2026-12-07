import { BrandLogo } from '@/components/brand-logo';
import Link from 'next/link';
import { services } from '@/lib/services';
import { contacts } from '@/lib/config';
export function Footer(){return <footer className="footer"><div className="container footer-top"><Link className="wordmark" href="/"><BrandLogo /></Link><p>გააზრებული სივრცე.<br/>მყარი საფუძველი.</p><nav className="footer-links" aria-label="სერვისები">{services.map(service=><Link key={service.slug} href={`/${service.slug}`}>{service.title}</Link>)}</nav><div className="footer-links">{contacts.map(c=><a key={c.href} href={c.href} {...(c.label==='Facebook'?{target:'_blank',rel:'noopener noreferrer'}:{})}>{c.label}</a>)}</div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} GeoArt Construction</span><span>იდეიდან მშენებლობამდე</span></div></footer>}
