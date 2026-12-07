import {getDictionary,type Locale} from '@/lib/i18n';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { GalleryProject } from '@/lib/projects';

export function ProjectCard({ project,locale='ka' }: { project: GalleryProject;locale?:Locale }) {
  return <Link className="gallery-card" href={project.href}>
    <span className="gallery-thumbnail"><Image src={project.coverImage.src} alt={project.coverImage.alt} fill sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1100px) 45vw, 30vw"/>{project.isDemo && <span className="project-demo-badge">{getDictionary(locale).demoProject}</span>}<span className="gallery-expand"><ArrowUpRight size={19}/></span></span>
    <span className="gallery-card-title">{project.title}</span>
    <span className="gallery-card-description">{project.shortDescription}</span>
    <span className="gallery-card-categories">{project.categories.join(' · ')}</span>
  </Link>;
}
