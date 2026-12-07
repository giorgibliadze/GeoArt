import {galleryProjects} from '@/lib/projects';
import {ProjectDetail,projectMetadata} from '@/components/project-detail';
type Props={params:Promise<{service:string;slug:string}>};
export function generateStaticParams(){return galleryProjects.map(p=>({service:p.service,slug:p.slug}));}
export async function generateMetadata({params}:Props){const {service,slug}=await params;return projectMetadata(service,slug,'ka');}
export default async function Page({params}:Props){const {service,slug}=await params;return <ProjectDetail service={service} slug={slug}/>;}
