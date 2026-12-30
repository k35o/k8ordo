import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';

import { browserTypes, buildFixture, serveBuilt } from '../../fixtures/build';
import type { BuiltFixture, ServedBuild } from '../../fixtures/build';

let built: BuiltFixture | undefined;
let served: ServedBuild | undefined;
let browser: Browser;

beforeAll(async () => {
  built = await buildFixture('document-error');
  served = await serveBuilt(built);
}, 120_000);

afterAll(async () => {
  served?.close();
  await built?.dispose();
});

describe.each(browserTypes)('src/document-error.tsx, in $name', ({ type }) => {
  beforeAll(async () => {
    browser = await type.launch();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('replaces the document of a root layout that failed, styled, and loads it again', async () => {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      if (sessionStorage.getItem('broke') !== null) return;
      sessionStorage.setItem('broke', '');
      localStorage.setItem('broken', '');
    });

    await page.goto(served?.origin ?? '');
    await page.getByText('the header failed').waitFor();

    expect(await page.title()).toBe('failed');
    expect(await page.getByText('error.tsx').count()).toBe(0);
    expect(
      await page
        .locator('[data-message]')
        .evaluate((element) =>
          getComputedStyle(element).getPropertyValue('--mark').trim(),
        ),
    ).toBe('mark-document-error');
    expect(
      await page.evaluate(() => (globalThis as { told?: unknown }).told),
    ).toStrictEqual([['the header failed', false]]);

    await page.evaluate(() => {
      localStorage.removeItem('broken');
    });
    await page.getByRole('button', { name: 'load again' }).click();

    await page.getByRole('heading', { name: 'home' }).waitFor();
    expect(await page.getByRole('banner').textContent()).toBe('header');
    await page.close();
  }, 30_000);
});
