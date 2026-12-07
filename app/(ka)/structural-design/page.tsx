import {ServicePage} from '@/components/service-page';
import {getDictionary,pageMetadata} from '@/lib/i18n';
const service=getDictionary().services.find(s=>s.slug==='structural-design')!;
export const metadata=pageMetadata('ka','/structural-design',service.seoTitle,service.description);
export default function Page(){return <ServicePage service={service}/>;}
