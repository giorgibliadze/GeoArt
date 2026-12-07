import { test, expect } from '@playwright/test';
import { getYouTubeVideoId, parseVideos, videos } from '../lib/videos';

const id = 'M7lc1UVf-VE';
test('validates supported URLs and ignores malformed records', () => {
  for (const url of [`https://www.youtube.com/watch?v=${id}&t=10`, `https://youtu.be/${id}?si=test`, `https://www.youtube.com/shorts/${id}`, `youtu.be/${id}`]) expect(getYouTubeVideoId(url)).toBe(id);
  for (const url of [null, '', 'https://youtube.com.evil.test/watch?v='+id, 'https://youtu.be/'+id+'/extra', 'https://youtube.com/watch?v=bad', 'javascript:alert(1)', 'https://user:pass@youtube.com/watch?v='+id, 'https://youtube.com:8080/watch?v='+id, 'https://example.com/'+id]) expect(getYouTubeVideoId(url)).toBeNull();
  expect(parseVideos(null)).toEqual([]);
  for (const isDemo of [true,false]) expect(parseVideos([{title:'ტესტი',youtubeUrl:`https://youtu.be/${id}`,isDemo}])[0].isDemo).toBe(isDemo);
  expect(parseVideos([{title:'ტესტი',youtubeUrl:`https://youtu.be/${id}`,isDemo:'true'}])).toEqual([]);
  expect(parseVideos([null, {}, {title:'',youtubeUrl:`https://youtu.be/${id}`}, {title:'ტესტი',description:42,youtubeUrl:`https://youtu.be/${id}`}])).toEqual([]);
  expect(parseVideos([{ title:' ტესტი ', description:' ', youtubeUrl:`https://youtu.be/${id}` }])).toEqual([{title:'ტესტი',youtubeUrl:`https://www.youtube.com/watch?v=${id}`,videoId:id}]);
});

test('section, empty state and cross-page menu anchor', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#videos');
  await expect(section.getByRole('heading', { name:'ვიდეოები',exact:true })).toBeVisible();
  expect(await page.evaluate(() => !!(document.querySelector('#gallery')!.compareDocumentPosition(document.querySelector('#videos')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  expect(await page.evaluate(() => !!(document.querySelector('#videos')!.compareDocumentPosition(document.querySelector('#contact')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  if (!videos.length) await expect(section).toContainText('ვიდეოები მალე დაემატება');
  for (const path of ['/','/construction','/structural-design','/architecture','/documentation']) {
    await page.goto(path);
    const menu = page.locator('.menu-toggle'); if (await menu.isVisible()) await menu.click();
    await page.locator('header nav').getByRole('link',{name:'ვიდეოები',exact:true}).click();
    await expect(page).toHaveURL('/#videos'); await expect(section).toBeInViewport();
    if (await menu.isVisible()) await expect(menu).toHaveAttribute('aria-expanded','false');
  }
});

test('cover, keyboard activation, deferred no-cookie player and responsive grid', async ({ page }) => {
  test.skip(!videos.length, 'Run with temporary video fixtures');
  // Isolate UI tests from YouTube/CDN availability. A live embed is checked separately.
  await page.route('**/_next/image?*', async route => {
    if (route.request().url().includes('ytimg')) return route.fulfill({path:'public/images/architecture.jpg',contentType:'image/jpeg'});
    return route.continue();
  });
  await page.route('https://www.youtube-nocookie.com/embed/**', route => route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="ka"><body>სატესტო პლეერი</body></html>'}));
  await page.goto('/');
  const section = page.locator('#videos');
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator('.video-card')).toHaveCount(videos.length);
  await expect(section.locator('iframe')).toHaveCount(0);
  for (const [index,video] of videos.entries()) {
    const card = section.locator('.video-card').nth(index);
    await expect(card.getByRole('heading')).toHaveText(video.title);
    if (video.isDemo) await expect(card.locator('.video-demo')).toHaveText('საილუსტრაციო ვიდეო');
    else await expect(card.locator('.video-demo')).toHaveCount(0);
    if (video.description) await expect(card.locator('.video-copy p')).toHaveText(video.description);
    else await expect(card.locator('.video-copy p')).toHaveCount(0);
    await expect(card.locator('img')).toHaveAttribute('alt', `${video.title} — ვიდეოს ქავერი`);
    await expect(card.getByRole('link',{name:'YouTube-ზე ნახვა'})).toHaveAttribute('href',video.youtubeUrl);
  }
  const play = section.getByRole('button',{name:`დაკვრა: ${videos[0].title}`,exact:true});
  await play.focus(); await page.keyboard.press('Enter');
  const player = section.locator('iframe');
  await expect(player).toHaveCount(1); await expect(player).toHaveAttribute('src',new RegExp(`^https://www.youtube-nocookie.com/embed/${videos[0].videoId}\\?autoplay=1`));
  await expect(player).toHaveAttribute('title',videos[0].title);
  await expect(player.contentFrame().locator('body')).toHaveText('სატესტო პლეერი');
  for (const width of [360,900,1280]) {
    await page.setViewportSize({width,height:900});
    const columns = await section.locator('.videos-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(width<=760?1:width<=1100?2:3);
    const ratio = await section.locator('.video-media').first().evaluate(el=>el.clientWidth/el.clientHeight);
    expect(ratio).toBeCloseTo(16/9,1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
