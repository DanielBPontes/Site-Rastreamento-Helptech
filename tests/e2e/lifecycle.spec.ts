import { test, expect, type Page } from '@playwright/test';

async function ready(page: Page) {
  await page.waitForFunction(() => Boolean(window.__experience));
  await page.evaluate(() => window.__experience!.waitForIdle());
}

test('link direto e redimensionamento mantêm o capítulo e o pôster corretos', async ({ page }) => {
  await page.goto('/?test&tier=0#cena-4');
  await ready(page);
  await expect.poll(() => page.evaluate(() => window.__experience!.getProgress())).toBeGreaterThan(.46);
  await expect(page.locator('#experiencia')).toHaveAttribute('data-scene', '3');
  await page.evaluate(async () => { window.__experience!.setProgress(.54); await window.__experience!.waitForIdle(); });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('[data-poster] img')).toHaveAttribute('src', /scene-4-mobile\.webp$/);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator('[data-poster] img')).toHaveAttribute('src', /scene-4\.webp$/);
});

test('histórico e preferência dinâmica preservam o ciclo de vida da experiência', async ({ page }) => {
  await page.goto('/?test');
  await ready(page);
  await page.goto('/planos');
  await page.goBack();
  await ready(page);
  await page.evaluate(async () => { window.__experience!.setProgress(.4); await window.__experience!.waitForIdle(); });
  await expect(page.locator('[data-scene-copy="2"]')).toHaveAttribute('aria-hidden', 'false');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => page.evaluate(() => window.__experience!.getTier())).toBe(0);
  await expect(page.locator('html')).not.toHaveClass(/\blenis\b/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(() => page.evaluate(() => window.__experience!.getTier())).toBeGreaterThan(0);
});

test('mapa pulsa parado e preserva o quadro ao reduzir movimento durante o scroll', async ({ page }) => {
  await page.goto('/?test');
  await ready(page);
  await page.locator('#experiencia').evaluate((section) => {
    window.scrollTo(0, (section.clientHeight - innerHeight) * .64);
  });
  await expect.poll(() => page.evaluate(() => window.__experience!.getProgress())).toBeCloseTo(.64, 2);
  const countFrames = () => page.evaluate(() => Number(window.__experience!.getStats().frames));
  const initialFrames = await countFrames();
  await expect.poll(countFrames).toBeGreaterThan(initialFrames + 5);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#experiencia')).toHaveAttribute('data-mode', 'reduced');
  await expect(page.locator('#experiencia')).toHaveAttribute('data-scene', '3');
  await expect(page.locator('[data-poster] img')).toHaveAttribute('src', /scene-4(?:-mobile)?\.webp$/);
});
