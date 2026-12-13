import { test, expect } from '@playwright/test';
test('C++ live input retains real hard execution termination and recovers after timeout', async ({ page, context, baseURL }) => {
  await context.addInitScript(() => localStorage.setItem('formethods:v2', JSON.stringify({ locale: 'en', programmingLanguage: 'cpp', learned: [], saved: [], recent: [] })));
  await page.goto(baseURL + '/cpp/playground'); await expect(page.locator('.cpp-input')).not.toHaveAttribute('open', '');
  const editor = page.locator('.editor-source textarea');
  await editor.fill('#include <iostream>\nint main(){int n{};std::cout<<"Start: "<<std::flush;std::cin>>n;volatile unsigned long count=0;while(true){count=count+1;}}');
  await page.locator('.sandbox-toolbar .button.primary').click(); await expect(page.locator('.terminal-input')).toBeVisible();
  await page.locator('.terminal-input textarea').fill('1'); const start = Date.now(); await page.locator('.terminal-input textarea').press('Enter');
  await expect(page.locator('.cpp-runtime-status')).toHaveAttribute('data-status', 'timeout', { timeout: 8000 });
  expect(Date.now() - start).toBeLessThan(7500); await expect(page.locator('.terminal-input')).not.toBeVisible();
  await page.locator('.sandbox-toolbar .small-button').last().click(); await editor.fill('#include <iostream>\nint main(){std::cout<<"recovered";}');
  await page.locator('.sandbox-toolbar .button.primary').click(); await expect(page.locator('.sandbox')).toHaveAttribute('data-status', 'success');
  await expect(page.locator('.terminal-transcript')).toHaveText('recovered');
});

test('C++ execution allowance is cumulative across input requests (held-Worker lifecycle fault injection)', async ({ page, context, baseURL }) => {
  await page.clock.install();
  await context.addInitScript(() => {
    localStorage.setItem('formethods:v2', JSON.stringify({ locale: 'en', programmingLanguage: 'cpp', learned: [], saved: [], recent: [] }));
    // Transport-only timing probe. Real Wasm pause/resume is tested separately.
    window.Worker = class extends EventTarget {
      onmessage: ((event: { data: unknown }) => void) | null = null;
      onerror = null;
      postMessage(data: { id: number; type?: string; mode: string }) {
        const emit = (payload: object) => this.onmessage?.({ data: { id: data.id, protocol:3, mode:data.mode, ...payload } });
        if (data.type === 'input') return;
        emit({type:'accepted'});
        emit({ type: 'status', status: 'running' });
        setTimeout(() => emit({ type: 'waiting', request: 1, stdout: 'Prompt: ', stderr: '' }), 4000);
      }
      terminate() { this.onmessage = null; }
    } as unknown as typeof Worker;
  });
  await page.goto(baseURL + '/cpp/playground'); await expect(page.locator('.cpp-input')).not.toHaveAttribute('open', '');
  await page.locator('.sandbox-toolbar .button.primary').click(); await page.clock.fastForward(4000); await expect(page.locator('.terminal-input')).toBeVisible();
  await page.clock.fastForward(6000); await expect(page.locator('.terminal-input')).toBeVisible();
  await page.locator('.terminal-input textarea').fill('one'); await page.locator('.terminal-input textarea').press('Enter');
  await page.clock.fastForward(1001); await expect(page.locator('.cpp-runtime-status')).toHaveAttribute('data-status', 'timeout');
});
