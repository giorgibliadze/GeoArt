import type { Metadata } from 'next';
import { services } from '@/lib/services';
import { ServicePage } from '@/components/service-page';
const service=services[2];
export const metadata:Metadata={title:service.seoTitle,description:service.description,alternates:{canonical:'/architecture'}};
export default function Page(){return <ServicePage service={service}/>}
