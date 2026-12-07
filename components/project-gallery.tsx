'use client';
import { useState } from 'react';
import { galleryProjects, projectCategories } from '@/lib/projects';
import { ProjectCard } from '@/components/project-card';

export function ProjectGallery() {
  const [filter, setFilter] = useState('ყველა');
  const visibleProjects = filter === 'ყველა' ? galleryProjects : galleryProjects.filter(project => project.categories.includes(filter));
  return <section id="gallery" className="gallery section" aria-labelledby="gallery-heading"><div className="container">
    <div className="section-heading"><div><div className="eyebrow">ჩვენი ნამუშევრები</div><h2 id="gallery-heading">პროექტების გალერეა</h2></div></div>
    <div className="gallery-filters" role="group" aria-label="პროექტების კატეგორიები">{['ყველა', ...projectCategories].map(category => <button key={category} type="button" aria-pressed={filter === category} aria-controls="gallery-projects" onClick={() => setFilter(category)}>{category}</button>)}</div>
    <div role="status" aria-live="polite" aria-atomic="true" className="gallery-feedback">{visibleProjects.length > 0 ? <p className="gallery-count">ნაჩვენებია {visibleProjects.length} პროექტი</p> : <p className="gallery-empty">{filter === 'ყველა' ? 'პროექტები ჯერ არ არის გამოქვეყნებული.' : 'ამ კატეგორიაში პროექტები ჯერ არ არის გამოქვეყნებული.'}</p>}</div>
    <div id="gallery-projects" className="gallery-grid">{visibleProjects.map(project => <ProjectCard key={project.href} project={project}/>)}</div>
  </div></section>;
}
