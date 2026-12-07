import { test, expect } from '@playwright/test';
import { hasGallery, galleryProjects, projectCategories, serviceSlugs } from '../lib/projects';

test('galleries, all category filters and menu links stay visible even with empty data', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#services + #gallery')).toHaveCount(1);
  await expect(page.locator('#gallery h2')).toHaveText('პროექტების გალერეა');
  const filters = page.getByRole('group', { name: 'პროექტების კატეგორიები' });
  await expect(filters.getByRole('button')).toHaveText(['ყველა', ...projectCategories]);
  if (!hasGallery) await expect(page.locator('#gallery .gallery-empty')).toHaveText('პროექტები ჯერ არ არის გამოქვეყნებული.');
  await page.setViewportSize({ width: 360, height: 900 });
  const boxes = await filters.getByRole('button').evaluateAll(buttons => buttons.map(button => { const rect = button.getBoundingClientRect(); return { left: rect.left, right: rect.right, top: rect.top }; }));
  expect(boxes.every(box => box.left >= 0 && box.right <= 360)).toBe(true);
  expect(new Set(boxes.map(box => box.top)).size).toBeGreaterThan(1);
  for (const service of serviceSlugs) {
    await page.goto(`/${service}`);
    const projects = galleryProjects.filter(project => project.service === service);
    const section = page.locator('.service-projects');
    await expect(section.getByRole('heading', { name: 'შესრულებული პროექტები' })).toBeVisible();
    await expect(section.locator('.gallery-card')).toHaveCount(projects.length);
    if (!projects.length) await expect(section.locator('.gallery-empty')).toHaveText('ამ კატეგორიაში პროექტები ჯერ არ არის გამოქვეყნებული.');
    const menu = page.locator('.menu-toggle'); if (await menu.isVisible()) await menu.click();
    await page.locator('header nav').getByRole('link', { name: 'გალერეა', exact: true }).click();
    await expect(page).toHaveURL('/#gallery'); await expect(page.locator('#gallery')).toBeInViewport();
  }
});

test('home filters and responsive cards link to project pages', async ({ page }) => {
  await page.goto('/');
  const filters = page.getByRole('group', { name: 'პროექტების კატეგორიები' });
  await expect(filters.getByRole('button', { name: 'ყველა', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.gallery-card')).toHaveCount(galleryProjects.length);
  for (const category of projectCategories) {
    const count = galleryProjects.filter(project => project.categories.includes(category)).length;
    const filter = filters.getByRole('button', { name: category, exact: true });
    await filter.focus(); await page.keyboard.press('Enter');
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.gallery-card')).toHaveCount(count);
    await expect(page).toHaveURL('/');
    if (!count) await expect(page.locator('#gallery .gallery-empty')).toHaveText('ამ კატეგორიაში პროექტები ჯერ არ არის გამოქვეყნებული.');
  }
  await filters.getByRole('button', { name: 'ყველა', exact: true }).click();
  for (const width of [360, 900, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    if (hasGallery) {
      const columns = await page.locator('.gallery-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
      expect(columns).toBe(width <= 760 ? 1 : width <= 1100 ? 2 : 3);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  if (hasGallery) {
    const card = page.locator('.gallery-card').first();
    await card.focus(); await expect(card).toBeFocused();
    const ratio = await card.locator('.gallery-thumbnail').evaluate(el => el.clientWidth / el.clientHeight);
    expect(ratio).toBeCloseTo(4 / 3, 1);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(galleryProjects[0].href);
    await expect(page.locator('h1')).toHaveText(galleryProjects[0].title);
  } else await expect(page.locator('#gallery .gallery-empty')).toHaveText('პროექტები ჯერ არ არის გამოქვეყნებული.');
});

for (const service of serviceSlugs) test(`${service}: service cards, project details, photos and return link`, async ({ page, request }) => {
  const projects = galleryProjects.filter(project => project.service === service);
  test.skip(!projects.length, 'No confirmed project for this service');
  const project = projects[0];
  await page.goto(`/${service}`);
  const section = page.locator('.service-projects');
  await expect(section.getByRole('heading', { name: 'შესრულებული პროექტები' })).toBeVisible();
  await expect(section.locator('.gallery-card')).toHaveCount(projects.length);
  const card = section.locator('.gallery-card').first();
  await expect(card).toContainText(project.title);
  await expect(card).toContainText(project.shortDescription);
  await card.click(); await expect(page).toHaveURL(project.href);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText(project.title);
  await expect(page.locator('.project-detail > .service-tagline')).toHaveText(project.shortDescription);
  expect(await page.title()).toContain(project.title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', project.shortDescription);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${project.href}$`));
  const cover = page.locator('.project-cover');
  await expect.poll(() => cover.locator('img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.project-photo')).toHaveCount(project.images.length);
  for (const image of await page.locator('.project-detail img').all()) { await image.scrollIntoViewIfNeeded(); await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0); }
  await page.screenshot({ path: `test-results/project-${service}-${page.viewportSize()!.width}.png`, fullPage: true });
  await cover.focus(); await page.keyboard.press('Enter');
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  await expect(modal.getByRole('button', { name: 'ფოტოების დახურვა' })).toBeFocused();
  if (project.images.length) {
    await page.keyboard.press('ArrowRight');
    await expect(modal.getByRole('status')).toHaveText(`2 / ${project.images.length + 1}`);
    await page.keyboard.press('ArrowLeft');
    await expect(modal.getByRole('status')).toHaveText(`1 / ${project.images.length + 1}`);
    await modal.getByRole('button', { name: 'შემდეგი ფოტო' }).click();
    await expect(modal.locator('figcaption')).toHaveText(project.images[0].alt);
    await modal.getByRole('button', { name: 'წინა ფოტო' }).click();
  } else await expect(modal.getByRole('button', { name: 'შემდეგი ფოტო' })).toHaveCount(0);
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    expect(await modal.evaluate(el => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape'); await expect(modal).not.toBeVisible(); await expect(cover).toBeFocused();
  const opener = project.images.length ? page.locator('.project-photo').first() : cover;
  await opener.click();
  await expect(modal.locator('figcaption')).toHaveText(project.images[0]?.alt || project.coverImage.alt);
  await modal.getByRole('button', { name: 'ფოტოების დახურვა' }).click(); await expect(opener).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const sitemap = await (await request.get('/sitemap.xml')).text(); if (project.isDemo) expect(sitemap).not.toContain(project.href); else expect(sitemap).toContain(project.href);
  await page.getByRole('link', { name: /— დაბრუნება/ }).click(); await expect(page).toHaveURL(`/${service}`);
  const menu = page.locator('.menu-toggle'); if (await menu.isVisible()) await menu.click();
  await page.locator('header nav').getByRole('link', { name: 'გალერეა', exact: true }).click();
  await expect(page).toHaveURL('/#gallery'); await expect(page.locator('#gallery')).toBeInViewport();
});

test('unknown services and project slugs return 404', async ({ page }) => {
  for (const path of ['/projects/unknown/test', '/projects/construction/not-a-published-project']) {
    const response = await page.goto(path); expect(response?.status()).toBe(404);
  }
});


test('all project URLs load their images and respect the demo publication flag', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const project of galleryProjects) {
    const response = await page.goto(project.href);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(project.title);
    if (project.isDemo) {
      await expect(page.locator('.project-demo-note')).toHaveText('საილუსტრაციო პროექტი');
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      expect(sitemap).not.toContain(project.href);
      expect(project.images).toHaveLength(2);
    } else {
      await expect(page.locator('.project-demo-note')).toHaveCount(0);
      expect(await page.locator('meta[name="robots"]').getAttribute('content')).not.toContain('noindex');
      expect(sitemap).toContain(project.href);
    }
    await expect(page.locator('.project-cover img, .project-photo img')).toHaveCount(1 + project.images.length);
    for (const image of await page.locator('.project-cover img, .project-photo img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
  }
  await page.goto('/');
  await expect(page.locator('#gallery .project-demo-badge')).toHaveCount(galleryProjects.filter(project => project.isDemo).length);
});
