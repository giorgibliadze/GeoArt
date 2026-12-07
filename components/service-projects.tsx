import { galleryProjects } from '@/lib/projects';
import { ProjectCard } from '@/components/project-card';

export function ServiceProjects({ service }: { service: string }) {
  const projects = galleryProjects.filter(project => project.service === service);
  return <section className="gallery section service-projects" aria-labelledby="service-projects-heading"><div className="container">
    <div className="section-heading"><h2 id="service-projects-heading">შესრულებული პროექტები</h2></div>
    {projects.length ? <div className="gallery-grid">{projects.map(project => <ProjectCard key={project.href} project={project}/>)}</div> : <p className="gallery-empty">ამ კატეგორიაში პროექტები ჯერ არ არის გამოქვეყნებული.</p>}
  </div></section>;
}
