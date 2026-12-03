import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

async function experience(page: Page) {
  await page.waitForFunction(() => Boolean((window as any).__experience));
  await page.evaluate(async () => { await (window as any).__experience.waitForIdle(); });
}

async function expectAutomaticScroll(page: Page, path: string) {
  await page.addInitScript(() => {
    window.addEventListener('scroll', function recordFirstScroll() {
      if (window.scrollY === 0) return;
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      performance.measure('first-scroll', { start: navigation.domInteractive, end: performance.now() });
      window.removeEventListener('scroll', recordFirstScroll);
    });
  });
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  const firstScroll = await page.waitForFunction(() => performance.getEntriesByName('first-scroll', 'measure')[0]?.duration, undefined, { timeout: 4_000 });
  const elapsed = await firstScroll.jsonValue();
  expect(elapsed).toBeLessThan(750);
}

async function assertChapterTargets(page: Page) {
  const chapters = page.getByRole('navigation', { name: 'Capítulos da experiência' }).locator('a');
  for (const chapter of await chapters.all()) {
    const box = await chapter.boundingBox();
    expect(box?.width, 'Largura do alvo de capítulo').toBeGreaterThanOrEqual(44);
    expect(box?.height, 'Altura do alvo de capítulo').toBeGreaterThanOrEqual(44);
  }
}

const routes = ['/', '/planos', '/empresas', '/perguntas-frequentes', '/contato', '/privacidade', '/termos', '/design-system', '/404'];

test('páginas acessíveis, sem erros de execução ou overflow', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const route of routes) {
    const response = await page.goto(`${route}?test&tier=0`);
    if (route === '/404') expect([200, 404]).toContain(response?.status());
    else expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    expect(overflow, `overflow em ${route}`).toBe(false);
    if (route === '/') await assertChapterTargets(page);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.filter(item => ['serious', 'critical'].includes(item.impact ?? '') || item.id === 'label-content-name-mismatch'), `axe em ${route}: ${JSON.stringify(violations)}`).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test('timeline é determinística e reversível, com captura dos onze pontos', async ({ page }, testInfo) => {
  const capture = ['chromium', 'mobile'].includes(testInfo.project.name);
  await page.goto('/?test');
  await experience(page);
  expect(await page.evaluate(() => (window as any).__experience.getTier())).toBeGreaterThan(0);
  await assertChapterTargets(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), 'Sem overflow no palco').toBe(false);
  const folder = `docs/screenshots/${testInfo.project.name}`;
  await mkdir(folder, { recursive: true });
  const stats: unknown[] = [];
  for (let step = 0; step <= 10; step++) {
    const progress = step / 10;
    await page.evaluate(async p => {
      const api = (window as any).__experience;
      api.setProgress(p);
      await api.waitForIdle();
    }, progress);
    const actual = await page.evaluate(() => (window as any).__experience.getProgress());
    expect(actual).toBeCloseTo(progress, 2);
    stats.push(await page.evaluate(() => ({ progress: (window as any).__experience.getProgress(), tier: (window as any).__experience.getTier(), stats: (window as any).__experience.getStats() })));
    if (capture) await page.screenshot({ path: `${folder}/progress-${step.toString().padStart(2, '0')}.png`, animations: 'disabled' });
  }
  for (const progress of [0.8, 0.6, 0.4, 0.2, 0]) {
    await page.evaluate(async p => { const api = (window as any).__experience; api.setProgress(p); await api.waitForIdle(); }, progress);
    expect(await page.evaluate(() => (window as any).__experience.getProgress())).toBeCloseTo(progress, 2);
  }
  await writeFile(`${folder}/stats.json`, JSON.stringify(stats, null, 2));
});

test('scroll real avança e retrocede sem capturar a barra nativa', async ({ page }) => {
  await page.goto('/?test');
  await experience(page);
  const range = await page.locator('#experiencia').evaluate(element => ({ top: element.getBoundingClientRect().top + scrollY, distance: element.clientHeight - innerHeight }));
  await page.evaluate(({ top, distance }) => scrollTo(0, top + distance * 0.74), range);
  await expect.poll(() => page.evaluate(() => (window as any).__experience.getProgress())).toBeGreaterThan(0.65);
  await page.evaluate(({ top, distance }) => scrollTo(0, top + distance * 0.1), range);
  await expect.poll(() => page.evaluate(() => (window as any).__experience.getProgress())).toBeLessThan(0.2);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe('hidden');
});

test('os capítulos ficam dentro da janela e abaixo do texto em telas compactas', async ({ page }) => {
  await page.goto('/?test&tier=0');
  await experience(page);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[320, 480], [568, 320], [768, 500], [1200, 600]]) {
    await page.setViewportSize({ width, height });
    await assertChapterTargets(page);
    for (const progress of [0, .39, .58, .78, .95]) {
      const violations = await page.evaluate(async value => {
        const api = window.__experience!;
        api.setProgress(value);
        await api.waitForIdle();
        const bottom = document.querySelector('.experience-bottom')!.getBoundingClientRect();
        const controls = [...document.querySelectorAll('.experience-bottom :is(a, button)')];
        const copy = document.querySelector('[data-scene-copy][aria-hidden="false"]')!;
        return {
          clipped: bottom.bottom > innerHeight || controls.some(control => {
            const rect = control.getBoundingClientRect();
            return rect.left < 0 || rect.right > innerWidth;
          }),
          overlaps: Array.from(copy.children).some(child => child.getBoundingClientRect().bottom > bottom.top),
        };
      }, progress);
      expect(violations, `${width}×${height}, progresso ${progress}`).toEqual({ clipped: false, overlaps: false });
    }
  }
});

test('a reprodução começa ao abrir a página e para com o controle de pausa', async ({ page }) => {
  await expectAutomaticScroll(page, '/?test');
  await experience(page);
  expect(await page.evaluate(() => window.__experience!.getTier())).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => window.__experience!.getProgress())).toBeGreaterThan(.02);
  await page.getByRole('button', { name: 'Pausar experiência 3D' }).click();
  const stoppedAt = await page.evaluate(() => window.scrollY);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.scrollY)).toBe(stoppedAt);
});

test('a rolagem automática inicia e pode ser pausada sem WebGL', async ({ page }) => {
  await expectAutomaticScroll(page, '/?test&no-webgl');
  await experience(page);
  expect(await page.evaluate(() => window.__experience!.getTier())).toBe(0);
  await page.getByRole('button', { name: 'Pausar rolagem automática' }).click();
  const stoppedAt = await page.evaluate(() => window.scrollY);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.scrollY)).toBe(stoppedAt);
  await page.getByRole('button', { name: 'Retomar rolagem automática' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(stoppedAt);
});

test('tier zero mantém narrativa e navegação por teclado', async ({ page }) => {
  await page.goto('/?test&tier=0');
  await experience(page);
  expect(await page.evaluate(() => (window as any).__experience.getTier())).toBe(0);
  await page.keyboard.press('Tab');
  const first = page.locator(':focus');
  await expect(first).toHaveText(/Pular a animação/i);
  await first.press('Enter');
  await expect(page).toHaveURL(/#planos/);
});

test('movimento reduzido usa fallback sem contexto WebGL', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?test');
  await experience(page);
  expect(await page.evaluate(() => (window as any).__experience.getTier())).toBe(0);
  await expect(page.locator('h1')).toBeVisible();
});

test('ausência de WebGL mantém fallback utilizável', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: any[]) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
      return getContext.apply(this, [type, ...args] as any);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto('/?test');
  await experience(page);
  expect(await page.evaluate(() => (window as any).__experience.getTier())).toBe(0);
  await expect(page.locator('h1')).toBeVisible();
});

test('contexto perdido muda para tier zero sem quebrar conteúdo', async ({ page }) => {
  await page.goto('/?test');
  await experience(page);
  if (await page.evaluate(() => (window as any).__experience.getTier()) === 0) test.skip(true, 'Contexto WebGL não disponível neste motor');
  await page.locator('canvas').first().evaluate(canvas => {
    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  });
  await expect.poll(() => page.evaluate(() => (window as any).__experience.getTier())).toBe(0);
  await expect(page.locator('h1')).toBeVisible();
});

test('página continua utilizável sem JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/');
  await expect(page.locator('h1')).toBeVisible();
  const plansLink = page.getByRole('link', { name: 'Ver planos', exact: true }).first();
  await expect(plansLink).toBeVisible();
  await plansLink.click();
  await expect(page.locator('h1')).toBeVisible();
  await context.close();
});

async function fillLead(page: Page) {
  const form = page.locator('[data-lead-form]').first();
  await form.locator('[name=name]').fill('Teste Automatizado');
  await form.locator('[name=phone]').fill('11999990000');
  await form.locator('[name=profile]').selectOption('business');
  await expect(form.locator('[name=vehicles]')).toBeVisible();
  await form.locator('[name=vehicles]').fill('3');
  await form.locator('[name=city]').fill('São Paulo, SP');
  await form.locator('[name=consent]').check();
  return form;
}

test('formulário valida campos e informa que destino está pendente', async ({ page }) => {
  await page.goto('/contato');
  const form = page.locator('[data-lead-form]').first();
  const submit = form.locator('[data-submit]');
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(form.locator('[name=name]')).toHaveAttribute('aria-invalid', 'true');
  await expect(form.locator('[data-form-status]')).toContainText('Confira os campos');
  await fillLead(page);
  await page.waitForTimeout(2600);
  await submit.click();
  await expect(form.locator('[data-form-status]')).toContainText('Nenhum dado foi enviado');
  await expect(form.locator('[data-form-status]')).toHaveAttribute('data-state', 'error');
});

test('formulário envia JSON para webhook isolado de teste', async ({ page }) => {
  const endpoint = 'https://leads.example.test/propostas';
  let sent: Record<string, unknown> | undefined;
  await page.route(endpoint, async route => {
    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type' } });
      return;
    }
    sent = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}', headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.route('**/contato*', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/\bdata-endpoint(?:="[^"]*")?(?=\s|>)/, `data-endpoint="${endpoint}"`);
    await route.fulfill({ response, body });
  });
  await page.goto('/contato');
  const form = await fillLead(page);
  await page.waitForTimeout(2600);
  await form.locator('[data-submit]').click();
  await expect(form.locator('[data-form-status]')).toHaveAttribute('data-state', 'success');
  expect(sent).toMatchObject({ name: 'Teste Automatizado', city: 'São Paulo, SP', profile: 'business', vehicles: 3, consent: true });
  expect(sent).not.toHaveProperty('website');
});
