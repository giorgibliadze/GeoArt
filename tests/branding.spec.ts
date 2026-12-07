import { test, expect } from '@playwright/test';

const names = ['მშენებლობა', 'კონსტრუქცია', 'არქიტექტურა', 'პროექტის შეთანხმება'];
const paths = ['/construction', '/structural-design', '/architecture', '/documentation'];

test('construction leads the homepage and both hero links work', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('სამშენებლო სამუშაოები');
  await expect(page.locator('.hero-copy > p')).toHaveText('GeoArt Construction გეგმავს და ასრულებს სამშენებლო სამუშაოებს. თუ პროექტი ჯერ მომზადების ეტაპზეა, დაგეხმარებით არქიტექტურულ და კონსტრუქციულ პროექტირებაში, ასევე პროექტის შეთანხმებისთვის საჭირო დოკუმენტაციის მომზადებასა და წარდგენაში.');
  await expect(page).toHaveTitle('სამშენებლო კომპანია | GeoArt Construction');
  await expect(page.locator('.service-card h3')).toHaveText(names);
  const first = page.locator('.service-card').first();
  await expect(first).toHaveAttribute('href', '/construction');
  await expect(first).toHaveCSS('background-color', 'rgb(255, 107, 53)');
  const positions = await page.locator('.service-card').evaluateAll(cards => cards.map(card => ({ top: card.getBoundingClientRect().top, left: card.getBoundingClientRect().left })));
  expect(positions.every(position => position.top >= positions[0].top)).toBe(true);
  await expect(page.locator('header nav a').filter({ hasText: /^(მშენებლობა|კონსტრუქცია|არქიტექტურა|პროექტის შეთანხმება)$/ })).toHaveText(names);
  await page.locator('.hero-actions').getByRole('link', { name: 'განვიხილოთ თქვენი პროექტი' }).click();
  await expect(page).toHaveURL('/#contact');
  await expect(page.locator('#contact')).toBeInViewport();
  await page.goto('/');
  await page.locator('.hero-actions').getByRole('link', { name: 'გაიგეთ მეტი მშენებლობაზე' }).click();
  await expect(page).toHaveURL('/construction');
  await expect(page).toHaveTitle('სამშენებლო სამუშაოების დაგეგმვა და შესრულება | GeoArt Construction');
  for (const [index, path] of paths.entries()) {
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(names[index]);
  }
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('.approach-image').scrollIntoViewIfNeeded();
    for (const image of await page.locator('main img').all()) { await image.scrollIntoViewIfNeeded(); await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0); }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.screenshot({ path: `test-results/construction-primary-${width}.png`, fullPage: true });
  }
});

test('browser receives only the new multi-size favicon', async ({ page, request }) => {
  await page.goto('/');
  const icons = page.locator('link[rel="icon"]');
  await expect(icons).toHaveCount(1);
  const href = await icons.getAttribute('href');
  expect(href).toMatch(/^\/favicon\.ico(?:\?|$)/);
  const response = await request.get(href!);
  expect(response.ok()).toBe(true);
  const bytes = await response.body();
  expect(bytes.readUInt16LE(0)).toBe(0);
  expect(bytes.readUInt16LE(2)).toBe(1);
  expect(bytes.readUInt16LE(4)).toBe(3);
  expect([0, 1, 2].map(i => [bytes[6 + i * 16], bytes[7 + i * 16]])).toEqual([[16,16],[32,32],[48,48]]);
  // Decode the actual advertised icon in the browser, rather than only inspecting HTML.
  const loaded = await page.evaluate(src => new Promise<boolean>(resolve => {
    const image = new Image(); image.onload = () => resolve(image.naturalWidth > 0); image.onerror = () => resolve(false); image.src = src;
  }), href!);
  expect(loaded).toBe(true);
});
