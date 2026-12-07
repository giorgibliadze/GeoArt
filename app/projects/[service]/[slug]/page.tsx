import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { galleryProjects, getProject, isServiceSlug, categoryNames } from '@/lib/projects';
import { ProjectPhotos } from '@/components/project-photos';

type Props = { params: Promise<{ service: string; slug: string }> };
function findProject(service: string, slug: string) {
  if (!isServiceSlug(service)) notFound();
  const project = getProject(service, slug);
  if (!project) notFound();
  return { project, service };
}
export function generateStaticParams() {
  return galleryProjects.map(project => ({ service: project.service, slug: project.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service, slug } = await params;
  const { project } = findProject(service, slug);
  return { title: `${project.title} — ${categoryNames[service as keyof typeof categoryNames]}`, description: project.shortDescription, robots: { index: !project.isDemo, follow: true }, alternates: { canonical: `/projects/${service}/${slug}` } };
}
export default async function ProjectPage({ params }: Props) {
  const values = await params;
  const { project, service } = findProject(values.service, values.slug);
  return <main id="main" className="container project-detail">
    <div className="breadcrumb"><Link href="/">მთავარი</Link><span>/</span><Link href={`/${service}`}>{categoryNames[service]}</Link><span>/</span><span>{project.title}</span></div>
    <div className="eyebrow">{categoryNames[service]}</div>{project.isDemo && <p className="project-demo-note">საილუსტრაციო პროექტი</p>}<h1>{project.title}</h1><p className="service-tagline">{project.shortDescription}</p>
    <ProjectPhotos title={project.title} photos={[project.coverImage, ...project.images]}/>
    <div className="project-detail-actions"><Link className="secondary-button" href={`/${service}`}><ArrowLeft size={18}/>{categoryNames[service]} — დაბრუნება</Link><Link className="button" href="/#contact">განვიხილოთ თქვენი პროექტი <ArrowUpRight size={19}/></Link></div>
  </main>;
}
