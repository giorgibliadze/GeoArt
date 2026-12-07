import {HomePage} from '@/components/home-page';
import {getDictionary,pageMetadata} from '@/lib/i18n';
const h=getDictionary().homePage;
export const metadata=pageMetadata('ka','/',h.seoTitle,h.description);
export default function Page(){return <HomePage/>;}
