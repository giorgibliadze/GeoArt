import {test,expect} from '@playwright/test';
import {locales,localePath,languageAlternates} from '../lib/i18n';
import {getGalleryProjects,publishedProjects,serviceSlugs} from '../lib/projects';

test('sitemap routes return 200 with localized SEO and demos remain crawlable noindex',async({request,page})=>{
 const sitemap=await request.get('/sitemap.xml');expect(sitemap.status()).toBe(200);
 const xml=await sitemap.text();
 const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match=>match[1]);
 expect(urls).toHaveLength((5+publishedProjects.length)*3);
 const titles=new Set<string>();
 for(const locale of locales)for(const path of ['/',...serviceSlugs.map(s=>`/${s}`),...publishedProjects.map(p=>p.href)]){
  const localized=localePath(path,locale),canonical=`https://www.geoartconstruction.ge${localized}`;
  expect(urls).toContain(canonical);
  const response=await request.get(localized,{maxRedirects:0});expect(response.status()).toBe(200);
  await page.goto(localized);
  await expect(page.locator('html')).toHaveAttribute('lang',locale);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',canonical);
  for(const [language,url] of Object.entries(languageAlternates(path)))await expect(page.locator(`link[hreflang="${language}"]`)).toHaveAttribute('href',url);
  const title=await page.title();expect(titles.has(title)).toBe(false);titles.add(title);
  await expect(page.locator('meta[name=description]')).toHaveAttribute('content',/\S/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content',title);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content','https://www.geoartconstruction.ge/images/architecture.jpg');
 }
 for(const locale of locales)for(const project of getGalleryProjects(locale).filter(p=>p.isDemo)){
  expect(urls).not.toContain(`https://www.geoartconstruction.ge${project.href}`);
  const response=await request.get(project.href);expect(response.status()).toBe(200);
  expect(await response.text()).toMatch(/name="robots" content="noindex, follow"/);
 }
 const robots=await request.get('/robots.txt');expect(robots.status()).toBe(200);
 const text=await robots.text();expect(text).toContain('Allow: /');expect(text).not.toContain('Disallow:');expect(text).toContain('Sitemap: https://www.geoartconstruction.ge/sitemap.xml');
});
