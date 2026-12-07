import construction from '@/data/projects/construction.json';
import structuralDesign from '@/data/projects/structural-design.json';
import architecture from '@/data/projects/architecture.json';
import documentation from '@/data/projects/documentation.json';

export const serviceSlugs = ['construction', 'structural-design', 'architecture', 'documentation'] as const;
export type ServiceSlug = typeof serviceSlugs[number];
export const categoryNames: Record<ServiceSlug, string> = {
  construction: 'მშენებლობა', 'structural-design': 'კონსტრუქცია', architecture: 'არქიტექტურა', documentation: 'პროექტის შეთანხმება',
};
export const projectCategories = serviceSlugs.map(service => categoryNames[service]);
export type ProjectCategory = string;
export type ProjectImage = { src: string; alt: string };
export type Project = {
  isDemo?: boolean;
  slug: string;
  title: string;
  shortDescription: string;
  coverImage: ProjectImage;
  images: ProjectImage[];
};
export type GalleryProject = Project & { service: ServiceSlug; categories: string[]; href: string };

export function isServiceSlug(value: string): value is ServiceSlug {
  return serviceSlugs.some(service => service === value);
}

function readProjects(service: ServiceSlug, value: unknown): Project[] {
  if (!Array.isArray(value)) throw new Error(`Expected project array for ${service}`);
  const slugs = new Set<string>();
  return value.map((item: Project) => {
    if (!item || typeof item.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) || slugs.has(item.slug)) {
      throw new Error(`Invalid or duplicate project slug in ${service}`);
    }
    slugs.add(item.slug);
    if (item.isDemo !== undefined && typeof item.isDemo !== 'boolean') throw new Error(`Invalid isDemo flag: ${service}/${item.slug}`);
    if (typeof item.title !== 'string' || !item.title.trim() || typeof item.shortDescription !== 'string' || !item.shortDescription.trim() || !Array.isArray(item.images)) {
      throw new Error(`Missing project content: ${service}/${item.slug}`);
    }
    for (const image of [item.coverImage, ...item.images]) {
      const prefix = `/projects/${service}/${item.slug}/`;
      if (!image || typeof image.src !== 'string' || !image.src.startsWith(prefix) || image.src.includes('..') || typeof image.alt !== 'string' || !image.alt.trim()) {
        throw new Error(`Invalid project image: ${service}/${item.slug}`);
      }
    }
    return item;
  });
}

const projectsByService: Record<ServiceSlug, Project[]> = {
  construction: readProjects('construction', construction),
  'structural-design': readProjects('structural-design', structuralDesign),
  architecture: readProjects('architecture', architecture),
  documentation: readProjects('documentation', documentation),
};
export function getServiceProjects(service: string): Project[] {
  return isServiceSlug(service) ? projectsByService[service] : [];
}
export function getProject(service: string, slug: string): Project | undefined {
  return getServiceProjects(service).find(project => project.slug === slug);
}
export const galleryProjects: GalleryProject[] = serviceSlugs.flatMap(service => projectsByService[service].map(project => ({
  ...project, service, categories: [categoryNames[service]], href: `/projects/${service}/${project.slug}`,
})));
export const hasGallery = galleryProjects.length > 0;

export const publishedProjects = galleryProjects.filter(project => !project.isDemo);
