import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

const cpuRate = Number(process.argv.find(value => value.startsWith('--cpu='))?.split('=')[1] ?? 1);
const captureTrace = process.env.PERF_TRACE === 'true';
if (![1, 4].includes(cpuRate)) throw new Error('Use --cpu=1 ou --cpu=4.');
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
  if (captureTrace) await cdp.send('Tracing.start', { categories: 'devtools.timeline,v8.execute,blink.user_timing,gpu,disabled-by-default-devtools.timeline.frame', transferMode: 'ReturnAsStream' });
  let system;
  try {
    const browserCdp = await browser.newBrowserCDPSession();
    system = await browserCdp.send('SystemInfo.getInfo');
    await browserCdp.detach();
  } catch { system = { note: 'Informação de GPU não disponível.' }; }
  await page.goto('http://127.0.0.1:4321/?test');
  await page.waitForFunction(() => Boolean(window.__experience));
  await page.evaluate(() => window.__experience.waitForIdle());
  const tier = await page.evaluate(() => window.__experience.getTier());
  const ranges = [[0, .14], [.14, .32], [.32, .46], [.46, .68], [.68, .86], [.86, 1]];
  const scenes = [];
  if (tier > 0) {
    for (let scene = 0; scene < ranges.length; scene++) {
      const [start, end] = ranges[scene];
      const result = await page.evaluate(async ({ start, end }) => {
        const api = window.__experience;
        api.setProgress(start);
        await api.waitForIdle();
        return new Promise(resolve => {
          const intervals = [];
          let first = 0;
          let previous = 0;
          function frame(now) {
            if (!first) { first = now; previous = now; }
            const elapsed = now - first;
            if (elapsed > 250) intervals.push(now - previous);
            previous = now;
            api.setProgress(start + (end - start) * Math.min(elapsed / 2500, 1));
            if (elapsed < 2500) requestAnimationFrame(frame);
            else {
              const sorted = [...intervals].sort((a, b) => a - b);
              const mean = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
              resolve({ frames: intervals.length, meanFrameMs: mean, fps: 1000 / mean, p95FrameMs: sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * .95))], stats: api.getStats(), tier: api.getTier() });
            }
          }
          requestAnimationFrame(frame);
        });
      }, { start, end });
      scenes.push({ scene: scene + 1, ...result });
    }
  }
  const report = {
    measuredAt: new Date().toISOString(),
    viewport: { width: 1440, height: 900 },
    cpuRate,
    browser: browser.version(),
    channel: process.env.PLAYWRIGHT_CHANNEL || 'playwright-chromium',
    traceCaptured: captureTrace,
    system,
    initialTier: tier,
    limitation: 'Amostra local automatizada/headless; intervalos de RAF com progresso avançado em cada quadro. Não comprova FPS renderizado em dispositivos físicos, INP de campo ou percentil75 de usuários. Tier0 não recebe métricas3D.',
    scenes,
  };
  await mkdir('docs/perf', { recursive: true });
  if (captureTrace) {
    const traceComplete = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve));
    await cdp.send('Tracing.end');
    const { stream } = await traceComplete;
    try {
    const chunks = async function* () {
      let eof = false;
      while (!eof) {
        const chunk = await cdp.send('IO.read', { handle: stream });
        yield chunk.base64Encoded ? Buffer.from(chunk.data, 'base64') : chunk.data;
        eof = chunk.eof;
      }
    };
    await pipeline(Readable.from(chunks()), createGzip(), createWriteStream(`docs/perf/experience-cpu-${cpuRate}.trace.json.gz`));
    } finally { await cdp.send('IO.close', { handle: stream }); }
  }
  const path = `docs/perf/experience-cpu-${cpuRate}.json`;
  await writeFile(path, JSON.stringify(report, null, 2));
  console.log(`Medição local registrada em ${path}; tier inicial ${tier}.`);
} finally {
  await browser.close();
}
