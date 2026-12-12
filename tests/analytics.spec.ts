import {test,expect} from '@playwright/test';

test('GA queue sends one view per pathname and only the three contact events',async({page})=>{
 // Isolate app behavior from Google stream settings and avoid polluting real reports.
 await page.route('https://www.googletagmanager.com/gtag/js**',route=>route.fulfill({contentType:'application/javascript',body:''}));
 await page.goto('/en');
 const events=()=>page.evaluate(()=>Array.from((window as unknown as {dataLayer: ArrayLike<unknown>[]}).dataLayer||[],item=>Array.from(item)));
 await expect.poll(async()=>(await events()).filter(item=>item[0]==='event'&&item[1]==='page_view').length).toBe(1);
 expect((await events()).find(item=>item[0]==='config')?.[2]).toMatchObject({send_page_view:false});
 await page.locator('.hero-actions a').first().click();
 await expect(page).toHaveURL(/#contact$/);
 expect((await events()).filter(item=>item[1]==='page_view')).toHaveLength(1);
 for(const section of ['#contact','footer'])for(const href of ['tel:','mailto:','https://www.facebook.com/']){
  // Prevent external handlers only in the test; the production listener does not cancel clicks.
  const link=page.locator(`${section} a[href^="${href}"]`);
  await link.evaluate(anchor=>anchor.addEventListener('click',event=>event.preventDefault(),{once:true}));
  await link.click();
 }
 const contactEvents=(await events()).filter(item=>String(item[1]).startsWith('click_'));
 expect(contactEvents.map(item=>item[1])).toEqual(['click_phone','click_email','click_facebook','click_phone','click_email','click_facebook']);
 expect(contactEvents[0][2]).toMatchObject({page:'/en',language:'en',link_location:'contact'});
 expect(contactEvents[3][2]).toMatchObject({page:'/en',language:'en',link_location:'footer'});
 await page.locator('.hero-actions a[href="/en/construction"]').click();
 await expect(page).toHaveURL('/en/construction');
 await expect.poll(async()=>(await events()).filter(item=>item[1]==='page_view').length).toBe(2);
 await page.goBack();
 await expect.poll(async()=>(await events()).filter(item=>item[1]==='page_view').length).toBe(3);
 const menu=page.locator('.menu-toggle');if(await menu.isVisible())await menu.click();
 await page.locator('.language-switch').getByRole('link',{name:'RU',exact:true}).click();
 await expect(page).toHaveURL('/ru#contact');
 await expect.poll(async()=>(await events()).filter(item=>item[1]==='page_view')).toHaveLength(4);
 expect((await events()).filter(item=>item[1]==='page_view').at(-1)?.[2]).toMatchObject({page_path:'/ru',language:'ru'});
});
