import { test, expect } from '@playwright/test';
import { publishedProjects } from '../lib/projects';
const paths=['/','/construction','/structural-design','/architecture','/documentation'];
for(const path of paths){test(`${path} content, navigation and contacts`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto(path);expect(response?.status()).toBe(200);
 await expect(page.locator('header img')).toHaveAttribute('src',/geoart-logo/);await expect(page.locator('footer img')).toHaveAttribute('src',/geoart-logo/);await expect(page.locator('html')).toHaveAttribute('lang','ka');await expect(page.locator('h1')).toHaveCount(1);
 expect(await page.title()).toContain('GeoArt Construction');await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',/.+/);
 const footer=page.locator('footer');for(const href of ['tel:+995555901365','mailto:info@geoartconstruction.ge','https://www.facebook.com/GeoArtConstruction'])await expect(footer.locator(`a[href="${href}"]`)).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 if(path==='/')await page.screenshot({path:`test-results/home-${page.viewportSize()?.width}.png`,fullPage:true});
 for(const img of await page.locator('main img').all()){await img.scrollIntoViewIfNeeded();await expect(img).toHaveAttribute('alt',/.+/);await expect.poll(()=>img.evaluate((el)=> (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);}
 const menu=page.locator('.menu-toggle');if(await menu.isVisible()){await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');await page.keyboard.press('Escape');await expect(menu).toHaveAttribute('aria-expanded','false');await expect(menu).toBeFocused();await menu.press('Enter');}
 await page.locator('nav').getByRole('link',{name:'კონტაქტი'}).click();await expect(page).toHaveURL(/\/#contact$/);await expect(page.locator('#contact')).toBeInViewport();
 for(const href of ['tel:+995555901365','mailto:info@geoartconstruction.ge','https://www.facebook.com/GeoArtConstruction'])await expect(page.locator(`#contact a[href="${href}"]`)).toBeVisible();
 if(await menu.isVisible())await expect(menu).toHaveAttribute('aria-expanded','false');expect(errors).toEqual([]);
});}
test('homepage service cards navigate to all four services',async({page})=>{await page.goto('/');await page.getByRole('link',{name:'გაიგეთ მეტი მშენებლობაზე',exact:true}).click();await expect(page).toHaveURL('/construction');await page.goto('/');for(const path of paths.slice(1)){await page.locator(`.service-card[href="${path}"]`).click();await expect(page).toHaveURL(path);await page.goto('/');}});
test('sitemap contains all main and project pages and robots references it',async({request})=>{const r=await request.get('/sitemap.xml');expect(r.ok()).toBeTruthy();expect((await r.text()).match(/<loc>/g)).toHaveLength(3 * (5 + publishedProjects.length));expect(await (await request.get('/robots.txt')).text()).toContain('/sitemap.xml');});
