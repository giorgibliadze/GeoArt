import { test, expect } from '@playwright/test';
import {getServiceProjects} from '../lib/projects';
const projects=getServiceProjects('documentation');

for (const project of projects) test(`${project.slug}: coordinated full-sheet images and mobile enlargement`, async ({ page, request }) => {
  await page.goto('/documentation');
  const href = `/projects/documentation/${project.slug}`;
  const card = page.locator(`.service-projects a[href="${href}"]`);
  await card.scrollIntoViewIfNeeded();
  await expect(card).toContainText(project.title);
  await expect(card.locator('img')).toHaveAttribute('alt', project.coverImage.alt);
  await expect.poll(() => card.locator('img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await card.click(); await expect(page).toHaveURL(href);
  await expect(page.locator('h1')).toHaveText(project.title);
  await expect(page.locator('.project-demo-note')).toHaveText('საილუსტრაციო პროექტი');
  const photos = [project.coverImage, ...project.images];
  for (const [index, photo] of photos.entries()) {
    const opener = index === 0 ? page.locator('.project-cover') : page.locator('.project-photo').nth(index - 1);
    await opener.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('figcaption')).toHaveText(photo.alt);
    await expect(dialog.locator('.gallery-full-image img')).toHaveCSS('object-fit', 'contain');
    await expect.poll(() => dialog.locator('img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    const original = dialog.getByRole('link', { name: 'სრული ზომით ნახვა' });
    await expect(original).toHaveAttribute('href', photo.src);
    expect((await request.get(photo.src)).ok()).toBe(true);
    // The unmodified source sheet, including all paper edges, decodes at full resolution.
    const dimensions = await page.evaluate(src => new Promise<number[]>(resolve => {
      const image = new Image(); image.onload = () => resolve([image.naturalWidth, image.naturalHeight]); image.onerror = () => resolve([]); image.src = src;
    }), photo.src);
    expect(dimensions).toEqual([3200,2400]);
    for (let step = 0; step < 7; step++) {
      await page.keyboard.press('Tab');
      expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
    }
    if (index === 0) {
      await dialog.getByRole('button', { name: 'შემდეგი ფოტო' }).click();
      await expect(dialog.locator('figcaption')).toHaveText(photos[1].alt);
      await page.keyboard.press('ArrowLeft');
      await expect(dialog.locator('figcaption')).toHaveText(photo.alt);
      await page.screenshot({ path: `test-results/${project.slug}-drawing-${page.viewportSize()!.width}.png` });
    }
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible(); await expect(opener).toBeFocused();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
