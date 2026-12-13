import { test, expect } from '@playwright/test';
import sharp from 'sharp';

// Compare the already-painted first line before/after Enter. A source-value-only
// assertion missed Chromium's contextual-font repaint defect in the old editor.
for (const route of ['/cpp/playground', '/cpp/lessons/cin-numbers', '/javascript/playground']) {
  test(`V8.2.2 immediate native editor painting ${route}`, async ({ page, context, baseURL }, info) => {
    await context.addInitScript(() => {
      localStorage.setItem('theme', 'light');
      localStorage.setItem('formethods:v2', JSON.stringify({ locale: 'en', programmingLanguage: 'cpp', learned: [], saved: [], recent: [] }));
    });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(baseURL + route);
    const editor = page.locator('.editor-source textarea').first();
    await expect(editor).toBeEditable();
    await editor.focus(); await page.keyboard.press('Control+A');
    const first = 'std::cout << "deneme";';
    await page.keyboard.type(first, { delay: 35 });
    await expect(editor).toHaveValue(first);
    expect(await editor.evaluate((e: HTMLTextAreaElement) => e.selectionStart)).toBe(first.length);
    const metrics = await editor.evaluate((e: HTMLTextAreaElement) => {
      const s = getComputedStyle(e), c = document.createElement('canvas').getContext('2d')!;
      c.font = `${s.fontSize} ${s.fontFamily}`;
      return { ligatures: s.fontVariantLigatures, features: s.fontFeatureSettings,
        top: Math.floor(parseFloat(s.paddingTop)), height: Math.ceil(parseFloat(s.lineHeight)),
        width: Math.floor(parseFloat(s.paddingLeft) + c.measureText(e.value).width) - 2 };
    });
    expect(metrics.ligatures).toBe('none');
    expect(metrics.features).toContain('"calt" 0');
    const before = await editor.screenshot({ caret: 'initial' });
    await info.attach('immediate-punctuation-before-enter', { body: before, contentType: 'image/png' });
    await page.keyboard.press('Enter');
    const after = await editor.screenshot({ caret: 'initial' });
    await info.attach('same-line-after-enter', { body: after, contentType: 'image/png' });
    const region = { left: 0, top: metrics.top, width: metrics.width, height: metrics.height };
    const a = await sharp(before).extract(region).removeAlpha().raw().toBuffer();
    const b = await sharp(after).extract(region).removeAlpha().raw().toBuffer();
    const changed = a.reduce((n, v, i) => n + (Math.abs(v - b[i]) > 8 ? 1 : 0), 0);
    expect(changed / a.length, 'first-line glyphs must already be correct before Enter').toBeLessThan(0.002);
    const rest = 'std::cin >> number; std::vector<int> values; ++ -- && || <= >= == != -> /* */ //';
    await page.keyboard.type(rest, { delay: 15 });
    await expect(editor).toHaveValue(first + '\n' + rest);
    await page.keyboard.press('Backspace'); await page.keyboard.type('/');
    expect(await editor.evaluate((e: HTMLTextAreaElement) => e.selectionStart)).toBe(first.length + 1 + rest.length);
    await page.keyboard.press('Control+Z');
    expect(await editor.inputValue()).not.toBe(first + '\n' + rest);
    await page.keyboard.press('Control+Shift+Z');
    await expect(editor).toHaveValue(first + '\n' + rest);
    await info.attach('all-operators', { body: await editor.screenshot({ caret: 'initial' }), contentType: 'image/png' });
    // Native clipboard operations and selection, without assigning the textarea.
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.keyboard.press('Control+A'); await page.keyboard.press('Control+C');
    expect(await page.evaluate(() => navigator.clipboard.readText().then(t => t.replace(/\r\n/g, '\n')))).toBe(first + '\n' + rest);
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
    await page.keyboard.press('Control+V');
    await expect(editor).toHaveValue(first + '\n' + rest + '\n' + first + '\n' + rest);
    // Real Chromium composition events exercise controlled-input composition.
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.imeSetComposition', { text: 'Çağrı', selectionStart: 5, selectionEnd: 5 });
    await cdp.send('Input.insertText', { text: 'Çağrı' });
    expect(await editor.inputValue()).toContain('Çağrı');
    await page.keyboard.press('Control+End');
    for (let i = 0; i < 30; i++) { await page.keyboard.press('Enter'); await page.keyboard.type('// satir'); }
    const scroll = await editor.evaluate(e => e.scrollTop);
    await page.keyboard.type(' :: << >>');
    expect(await editor.evaluate(e => e.scrollTop)).toBe(scroll);
    expect(await editor.evaluate((e: HTMLTextAreaElement) => e.selectionStart === e.value.length)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
