import {test,expect} from '@playwright/test';
import {locales,localePath,getDictionary} from '../lib/i18n';
import {getProject} from '../lib/projects';
for(const locale of locales)for(const basePath of ['/','/construction','/projects/construction/two-storey-house']){
 const path=localePath(basePath,locale),dictionary=getDictionary(locale);
 test(`${path}: direct HTTP 200, refresh and language`,async({page,request})=>{
  const raw=await request.get(path);expect(raw.status()).toBe(200);expect(await raw.text()).toContain(`<html lang="${locale}"`);
  expect((await page.goto(path))?.status()).toBe(200);
  const heading=basePath==='/'?dictionary.homePage.h1:basePath==='/construction'?dictionary.services[0].heading:getProject('construction','two-storey-house',locale)!.title;
  await expect(page.locator('h1')).toHaveText(heading);await expect(page.locator('html')).toHaveAttribute('lang',locale);
  expect((await page.reload())?.status()).toBe(200);await expect(page.locator('h1')).toHaveText(heading);
  const menu=page.locator('.menu-toggle');if(await menu.isVisible())await menu.click();
  const next=locale==='en'?'ru':'en';await page.locator('.language-switch').getByRole('link',{name:next.toUpperCase(),exact:true}).click();
  await expect(page).toHaveURL(localePath(basePath,next));await expect(page.locator('html')).toHaveAttribute('lang',next);await expect(page.locator('.language-switch a[aria-current=true]')).toHaveText(next.toUpperCase());
 });
}
test('unknown language and missing project remain HTTP 404',async({request})=>{for(const path of ['/de','/de/construction','/ka','/projects/construction/missing','/en/projects/construction/missing','/ru/projects/construction/missing'])expect((await request.get(path)).status()).toBe(404);});
