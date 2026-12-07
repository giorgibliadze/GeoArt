import {ServicePage} from '@/components/service-page';
import {getDictionary,pageMetadata} from '@/lib/i18n';
const service=getDictionary().services.find(s=>s.slug==='documentation')!;
export const metadata=pageMetadata('ka','/documentation',service.seoTitle,service.description);
export default function Page(){return <ServicePage service={service}/>;}
