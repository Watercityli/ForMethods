import { test, expect, publicPath } from './fixtures';
import { loadCurriculum } from '../src/curriculum/registry';
import { technologies, type Technology } from '../src/lib/technologies';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

test('short taxonomies expose every category without a toggle, and SSR avoids mounting the long hidden tail', async () => {
  expect(execFileSync(process.execPath, [path.resolve('scripts/validate-home-categories.cjs')], { encoding: 'utf8' })).toContain('PASS:');
});

for (const technology of Object.keys(technologies) as Technology[]) {
  test(`${technology}: compact Home categories expand accessibly in every locale, theme and responsive width`, async ({ page }, testInfo) => {
    test.setTimeout(240000);
    const curriculum = await loadCurriculum(technology);
    const failures: string[] = [];
    page.on('pageerror', error => failures.push(error.message));
    page.on('console', message => { if (message.type() === 'error') failures.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
    const own = curriculum.topics[0].id;
    await page.addInitScript(({ technology, own }) => {
      if (!localStorage.getItem('formethods:v2')) localStorage.setItem('formethods:v2', JSON.stringify({ locale: 'en', programmingLanguage: technology, learned: [own], saved: [own], recent: [own] }));
    }, { technology, own });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [390, 768, 1024, 1440]) {
      for (const locale of ['en', 'tr'] as const) {
        for (const theme of ['dark', 'light']) {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(publicPath(technology === 'python' ? '/' : `/${technology}`));
          await page.evaluate(({ locale, theme }) => {
            const state = JSON.parse(localStorage.getItem('formethods:v2')!);
            localStorage.setItem('formethods:v2', JSON.stringify({ ...state, locale }));
            localStorage.setItem('theme', theme);
          }, { locale, theme });
          await page.reload();
          await expect(page.locator('html')).toHaveAttribute('lang', locale);
          await expect(page.locator('.theme-toggle')).toHaveAttribute('data-theme', theme);
          const label = `${technology}/${width}/${locale}/${theme}`;
          const grid = page.locator('.home-category-grid');
          const cards = grid.locator('.type-card');
          const limit = width <= 640 ? 2 : width <= 900 ? 3 : 5;
          await expect(cards, label).toHaveCount(limit);
          const before = await page.evaluate(() => ({ state: localStorage.getItem('formethods:v2'), origin: performance.timeOrigin, url: location.href }));
          const expectedHrefs = curriculum.categories.map(category => publicPath(`${technology === 'python' ? '' : '/' + technology}/explore?${technology === 'python' ? 'type' : 'category'}=${category.id}`));
          expect(await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('href'))), label).toEqual(expectedHrefs.slice(0, limit));
          const geometry = await cards.evaluateAll(nodes => nodes.map(node => { const r = node.getBoundingClientRect(); return { top: r.top, width: r.width }; }));
          expect(Math.max(...geometry.map(r => r.top)) - Math.min(...geometry.map(r => r.top)), label).toBeLessThan(1);
          expect(Math.max(...geometry.map(r => r.width)) - Math.min(...geometry.map(r => r.width)), label).toBeLessThan(1);
          const toggle = page.locator('.home-category-toggle');
          await expect(toggle).toHaveAccessibleName(locale === 'tr' ? 'Daha fazla göster' : 'Show more');
          await expect(toggle).toHaveAttribute('aria-expanded', 'false');
          await expect(toggle).toHaveAttribute('aria-controls', (await grid.getAttribute('id'))!);
          expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await toggle.focus();
          expect(await toggle.evaluate(node => getComputedStyle(node).outlineWidth)).not.toBe('0px');
          await page.keyboard.press('Enter');
          await expect(cards).toHaveCount(curriculum.categories.length);
          await expect(toggle).toHaveAttribute('aria-expanded', 'true');
          await expect(toggle).toHaveAccessibleName(locale === 'tr' ? 'Daha az göster' : 'Show less');
          expect(await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))).toEqual(expectedHrefs);
          for (const [index, category] of curriculum.categories.entries()) {
            await expect(cards.nth(index).locator('.type-count')).toContainText(String(category.topicIds.length));
          }
          if (technology === 'python') {
            await testInfo.attach(`${label.replaceAll('/', '-')}-expanded`, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
          }
          await toggle.scrollIntoViewIfNeeded();
          await toggle.focus();
          await page.keyboard.press('Space');
          await expect(cards).toHaveCount(limit);
          await expect(toggle).toBeFocused();
          await expect(toggle).toBeInViewport();
          await expect(toggle).toHaveAttribute('aria-expanded', 'false');
          const after = await page.evaluate(() => ({ state: localStorage.getItem('formethods:v2'), origin: performance.timeOrigin, url: location.href, overflow: document.documentElement.scrollWidth > innerWidth }));
          expect(after.state, label).toBe(before.state);
          expect(after.origin, label).toBe(before.origin);
          expect(after.url, label).toBe(before.url);
          expect(after.overflow, label).toBe(false);
          await expect(page.locator('.compare-banner')).toHaveCount(1);
          await expect(page.locator('.recent-section .method-card')).toHaveCount(1);
          await expect(page.locator('footer')).toHaveCount(1);
          if (technology === 'python' || width === 390 && locale === 'tr' && theme === 'dark') {
            await testInfo.attach(`${label.replaceAll('/', '-')}-collapsed`, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
          }
        }
      }
    }
    await page.locator('.home-category-toggle').click();
    const last = page.locator('.home-category-grid .type-card').last();
    await last.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(url => url.pathname.endsWith('/explore') && (url.searchParams.get('type') ?? url.searchParams.get('category')) === curriculum.categories.at(-1)!.id);
    await expect(page.locator('.method-card')).toHaveCount(curriculum.categories.at(-1)!.topicIds.length);
    expect(failures).toEqual([]);
  });
}

test('expansion resets on technology change but survives locale/theme changes; responsive focus never points at an unmounted card', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(publicPath('/'));
  const cards = page.locator('.home-category-grid .type-card');
  const toggle = page.locator('.home-category-toggle');
  await expect(cards).toHaveCount(5);
  await cards.nth(4).focus();
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(cards).toHaveCount(2);
  await expect(toggle).toBeFocused();
  await toggle.click();
  await expect(cards).toHaveCount(18);
  await page.locator('.language-trigger').click();
  await page.getByRole('menuitemradio', { name: 'TR Türkçe', exact: true }).click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('.theme-toggle').click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('.programming-trigger').click();
  await page.getByRole('menuitemradio', { name: 'C++ C++20', exact: true }).click();
  await expect(page.locator('.home-page')).toHaveAttribute('data-technology', 'cpp');
  await expect(cards).toHaveCount(2);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(cards.first()).toHaveAttribute('href', publicPath('/cpp/explore?category=introduction'));
  await toggle.click();
  await cards.last().focus();
  // Programmatic collapse also restores focus from content about to unmount.
  await toggle.evaluate((button: HTMLButtonElement) => button.click());
  await expect(cards).toHaveCount(2);
  await expect(toggle).toBeFocused();
  await expect(toggle).toBeInViewport();
});
