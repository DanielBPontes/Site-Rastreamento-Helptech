import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { easing } from './timeline/easing';
import { clampProgress, sceneAtProgress, scenes, sceneWeight, type SceneDefinition } from './timeline/scenes';
import type { RenderStats, WorldRenderer } from './render/world';

export type ExperienceAPI = {
  setProgress(progress: number): void;
  getProgress(): number;
  waitForIdle(): Promise<void>;
  getStats(): RenderStats | Record<string, unknown>;
  getTier(): number;
};

declare global {
  interface Window { __experience?: ExperienceAPI }
}

function chapterProgress(scene: SceneDefinition): number {
  return scene.id === 'cena-6' ? 0.96 : scene.start + (scene.start ? 0.022 : 0);
}

const autoplayDelayMs = 1_000;
const autoplayDurationSeconds = 30;

/** Mount once. The returned teardown owns every listener, observer and GPU resource. */
export async function mountExperience(root: HTMLElement): Promise<() => void> {
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const canvas = root.querySelector<HTMLCanvasElement>('canvas[data-canvas]');
  if (!stage || !canvas) return () => undefined;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const query = new URLSearchParams(location.search);
  const forcedStatic = query.get('tier') === '0' || query.has('no-webgl');
  const reduceMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');
  const copies = Array.from(root.querySelectorAll<HTMLElement>('[data-scene-copy]'));
  const chapters = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-chapter]'));
  const posterNode = root.querySelector<HTMLElement>('[data-poster]');
  const poster = posterNode instanceof HTMLImageElement ? posterNode : posterNode?.querySelector('img');
  const posterSources = posterNode?.querySelectorAll('source') ?? [];
  const sceneLabel = root.querySelector<HTMLElement>('[data-scene-label]');
  const progressBar = root.querySelector<HTMLElement>('[data-progress]');
  const modeLabel = root.querySelector<HTMLElement>('[data-mode-label]');
  const pauseButton = root.querySelector<HTMLButtonElement>('[data-pause]');
  let world: WorldRenderer | null = null;
  let reduced = reduceMedia.matches;
  let mobile = window.innerWidth < 768;
  let destroyed = false;
  let inView = true;
  let paused = false;
  let manualControl = false;
  let pendingFrame = 0;
  let activeScene = -1;
  let loading = false;
  let stopLenis: (() => void) | undefined;
  let lenisRequest = 0;
  let autoplayAvailable = !reduced && !location.hash && window.scrollY === 0;
  let autoplayTimer = 0;
  let autoplay: gsap.core.Tween | undefined;
  let autoplayScrollY = window.scrollY;
  const state = { progress: 0 };

  function syncMode(): void {
    const has3D = Boolean(world && !loading);
    const staticMode = !has3D || reduced || paused;
    root.dataset.mode = reduced ? 'reduced' : staticMode ? 'static' : 'webgl';
    root.dataset.paused = String(paused);
    canvas!.style.opacity = staticMode ? '0' : '1';
    if (posterNode) posterNode.style.opacity = staticMode ? '1' : '0';
    if (modeLabel) modeLabel.textContent = reduced ? 'Movimento reduzido' : staticMode ? 'Modo estático' : 'Experiência 3D';
    if (pauseButton) {
      pauseButton.setAttribute('aria-pressed', String(paused));
      pauseButton.disabled = reduced || (!has3D && !autoplayAvailable && !autoplay);
      const action = paused ? 'Retomar' : 'Pausar';
      const target = has3D ? 'experiência 3D' : 'rolagem automática';
      pauseButton.setAttribute('aria-label', `${action} ${target}`);
      pauseButton.title = `${action} ${target}`;
      pauseButton.innerHTML = `<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="${paused ? 'M5 3 13 8 5 13Z' : 'M4 3h2v10H4zm6 0h2v10h-2z'}"/></svg>`;
    }
  }

  function render(): void {
    pendingFrame = 0;
    if (destroyed || !world || loading || !inView || document.hidden || reduced || paused) return;
    world.update(state.progress, mobile);
    if (world.render(!manualControl) || autoplay) requestRender();
  }

  function requestRender(): void {
    if (!pendingFrame && world && !loading && inView && !document.hidden && !reduced && !paused) pendingFrame = requestAnimationFrame(render);
  }

  function syncHUD(): void {
    const p = clampProgress(state.progress);
    const current = sceneAtProgress(p);
    const sceneChanged = current !== activeScene;
    root.dataset.scene = String(current);
    root.style.setProperty('--experience-progress', String(p));
    for (const copy of copies) {
      const index = Number(copy.dataset.sceneCopy);
      const weight = sceneWeight(p, index);
      copy.style.opacity = String(weight);
      copy.style.visibility = weight > 0.001 ? 'visible' : 'hidden';
      if (sceneChanged) {
        copy.style.pointerEvents = index === current ? 'auto' : 'none';
        copy.setAttribute('aria-hidden', String(index !== current));
        copy.inert = index !== current;
      }
    }
    if (progressBar) {
      progressBar.style.width = '100%';
      progressBar.style.transformOrigin = 'left';
      progressBar.style.transform = `scaleX(${p})`;
    }
    if (sceneChanged) {
      activeScene = current;
      for (const chapter of chapters) {
        const active = Number(chapter.dataset.chapter) === current;
        if (active) chapter.setAttribute('aria-current', 'step'); else chapter.removeAttribute('aria-current');
      }
      if (sceneLabel) sceneLabel.textContent = scenes[current]!.label;
      if (poster) {
        const frame = current + 1;
        // Sources must change with the img; otherwise <picture> would retain scene one.
        posterSources.forEach((source) => source.removeAttribute('srcset'));
        poster.src = `/assets/provisional/scene-${frame}${mobile ? '-mobile' : ''}.webp`;
      }
    }
    root.dispatchEvent(new CustomEvent('experience:progress', { detail: { progress: p, scene: current, tier: world && !reduced && !paused ? world.getTier() : 0 } }));
    requestRender();
  }

  const master = gsap.timeline({ paused: true, defaults: { ease: easing.linear }, onUpdate: syncHUD });
  master.to(state, { progress: 1, duration: 1, ease: easing.linear }, 0);
  for (const scene of scenes) master.addLabel(scene.id, scene.start);
  const scrollTrigger = ScrollTrigger.create({
    trigger: root, start: 'top top', end: 'bottom bottom', animation: master,
    scrub: reduced ? true : 0.35, invalidateOnRefresh: true,
    // Refresh can restore timeline progress with callbacks suppressed.
    onRefresh: syncHUD,
  });

  function clearAutoplayTimer(): void {
    window.clearTimeout(autoplayTimer);
    autoplayTimer = 0;
  }

  function stopAutoplay(): void {
    if (!autoplayAvailable && !autoplay) return;
    autoplayAvailable = false;
    clearAutoplayTimer();
    autoplay?.kill();
    autoplay = undefined;
    if (!destroyed) syncMode();
  }

  function scheduleAutoplay(delay = autoplayDelayMs): void {
    if (!autoplayAvailable || autoplayTimer || paused || document.hidden) return;
    autoplayTimer = window.setTimeout(() => {
      autoplayTimer = 0;
      startAutoplay();
    }, delay);
  }

  function startAutoplay(): void {
    if (!autoplayAvailable || reduced || paused || document.hidden || window.scrollY !== 0) return;
    autoplayAvailable = false;
    const playback = { progress: 0 };
    autoplay = gsap.to(playback, {
      progress: 1,
      duration: autoplayDurationSeconds,
      ease: 'none',
      onUpdate: () => {
        if (window.scrollY !== autoplayScrollY) { stopAutoplay(); return; }
        const top = gsap.utils.interpolate(scrollTrigger.start, scrollTrigger.end, playback.progress);
        window.scrollTo({ top, behavior: 'instant' });
        autoplayScrollY = window.scrollY;
      },
      onComplete: () => { autoplay = undefined; syncMode(); },
    });
    syncMode();
    requestRender();
  }

  const cancelOnScroll = (): void => {
    if ((autoplayAvailable || autoplay) && window.scrollY !== (autoplay ? autoplayScrollY : 0)) stopAutoplay();
  };
  window.addEventListener('scroll', cancelOnScroll, { passive: true });
  scheduleAutoplay(Math.max(0, autoplayDelayMs - performance.now()));

  const observer = new IntersectionObserver(([entry]) => {
    inView = Boolean(entry?.isIntersecting);
    if (inView) requestRender();
    else if (pendingFrame) { cancelAnimationFrame(pendingFrame); pendingFrame = 0; }
  }, { threshold: 0 });
  observer.observe(root);
  const resizeObserver = new ResizeObserver(() => { world?.resize(); requestRender(); });
  resizeObserver.observe(stage);
  const visibility = (): void => {
    if (document.hidden) {
      clearAutoplayTimer();
      autoplay?.pause();
      if (pendingFrame) { cancelAnimationFrame(pendingFrame); pendingFrame = 0; }
      return;
    }
    if (!paused) autoplay?.resume();
    scheduleAutoplay();
    requestRender();
  };
  document.addEventListener('visibilitychange', visibility);

  const media = gsap.matchMedia();
  media.add({ mobile: '(max-width: 767px)', desktop: '(min-width: 768px)', reduce: '(prefers-reduced-motion: reduce)' }, (context) => {
    mobile = Boolean(context.conditions?.mobile);
    reduced = Boolean(context.conditions?.reduce);
    activeScene = -1;
    syncMode();
    syncHUD();
    world?.resize();
    requestRender();
  });

  function releaseControl(): void {
    stopAutoplay();
    if (!manualControl) return;
    manualControl = false;
    scrollTrigger.enable(false, false);
    ScrollTrigger.update();
  }
  const releaseOnKey = (event: KeyboardEvent): void => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) releaseControl();
  };
  window.addEventListener('wheel', releaseControl, { passive: true });
  window.addEventListener('touchmove', releaseControl, { passive: true });
  window.addEventListener('keydown', releaseOnKey);
  const chapterListeners = chapters.map((chapter) => {
    const handler = (event: MouseEvent): void => {
      const scene = scenes[Number(chapter.dataset.chapter)];
      if (!scene || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      releaseControl();
      const target = scrollTrigger.start + chapterProgress(scene) * (scrollTrigger.end - scrollTrigger.start);
      window.scrollTo({ top: target, behavior: reduced ? 'instant' : 'smooth' });
      history.replaceState(null, '', `#${scene.id}`);
    };
    chapter.addEventListener('click', handler);
    return { chapter, handler };
  });
  const togglePause = (): void => {
    paused = !paused;
    if (paused) {
      clearAutoplayTimer();
      autoplay?.pause();
    } else if (!document.hidden) {
      autoplay?.resume();
      scheduleAutoplay();
    }
    syncMode();
    requestRender();
  };
  pauseButton?.addEventListener('click', togglePause);

  function scrollToHash(): void {
    const match = /^#cena-([1-6])$/.exec(location.hash);
    if (!match) return;
    const scene = scenes[Number(match[1]) - 1];
    if (!scene) return;
    releaseControl();
    const progress = chapterProgress(scene);
    const target = scrollTrigger.start + progress * (scrollTrigger.end - scrollTrigger.start);
    window.scrollTo({ top: target, behavior: 'instant' });
    ScrollTrigger.update();
    // A deep link is a navigation cut, rather than a delayed camera journey.
    scrollTrigger.getTween()?.progress(1);
    master.progress(progress);
    requestRender();
  }
  window.addEventListener('hashchange', scrollToHash);
  const restorePage = (event: PageTransitionEvent): void => {
    if (!event.persisted) return;
    ScrollTrigger.refresh();
    world?.resize();
    requestRender();
  };
  window.addEventListener('pageshow', restorePage);

  function fallBack(): void {
    if (pendingFrame) { cancelAnimationFrame(pendingFrame); pendingFrame = 0; }
    world?.dispose();
    world = null;
    syncMode();
  }

  async function startWorld(): Promise<void> {
    if (loading || world || destroyed || forcedStatic || reduced) return;
    loading = true;
    try {
      const { createWorldRenderer } = await import('./render/world');
      if (destroyed || reduced) return;
      const nextWorld = await createWorldRenderer(canvas!, stage!, fallBack, query.get('modelos') !== 'procedurais');
      if (destroyed || reduced) {
        nextWorld?.dispose();
        return;
      }
      world = nextWorld;
      if (world) {
        await world.warmup();
        if (destroyed || !world) return;
        if (inView && !document.hidden && !reduced && !paused) {
          world.update(state.progress, mobile);
          world.render();
        }
      }
    } catch (error) {
      // The static narrative stays usable even if context creation or import fails.
      if (import.meta.env.DEV) console.warn('Experiência 3D indisponível; usando quadros estáticos.', error);
      fallBack();
    } finally {
      loading = false;
      if (!destroyed) { syncMode(); requestRender(); }
    }
  }
  const reducedChange = (): void => {
    reduced = reduceMedia.matches;
    if (reduced) stopAutoplay();
    void configureLenis();
    syncMode();
    if (!reduced) void startWorld();
    requestRender();
  };
  reduceMedia.addEventListener('change', reducedChange);

  async function configureLenis(): Promise<void> {
    // Every preference change cancels the previous instance/import. Native
    // scrolling takes over immediately when motion is reduced or touch is used.
    stopLenis?.();
    stopLenis = undefined;
    const request = ++lenisRequest;
    if (destroyed || reduceMedia.matches || !finePointer.matches || forcedStatic) return;
    try {
      const { default: Lenis } = await import('lenis');
      if (!destroyed && request === lenisRequest && !reduceMedia.matches && finePointer.matches) {
        const lenis = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true, syncTouch: false, anchors: false });
        lenis.on('scroll', ScrollTrigger.update);
        const ticker = (time: number): void => { if (!document.hidden && !manualControl && !reduced) lenis.raf(time * 1000); };
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);
        stopLenis = () => { gsap.ticker.remove(ticker); lenis.destroy(); };
      }
    } catch { /* Native scroll is sufficient if the optional enhancement fails. */ }
  }
  const pointerChange = (): void => { void configureLenis(); };
  finePointer.addEventListener('change', pointerChange);
  await configureLenis();

  await startWorld();
  syncMode();
  syncHUD();
  root.dataset.enhanced = 'true';
  ScrollTrigger.refresh();
  scrollToHash();
  if (import.meta.env.DEV || query.has('test')) {
    window.__experience = {
      setProgress(progress) {
        stopAutoplay();
        manualControl = true;
        scrollTrigger.disable(false);
        scrollTrigger.getTween()?.pause();
        master.pause().progress(clampProgress(progress));
        state.progress = clampProgress(progress);
        syncHUD();
      },
      getProgress: () => state.progress,
      async waitForIdle() {
        while (loading) await new Promise<void>((resolve) => setTimeout(resolve, 20));
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        if (pendingFrame) await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      },
      getStats: () => world?.getStats() ?? { mode: root.dataset.mode, tier: 0, frames: 0, drawCalls: 0, triangles: 0, frameTimes: [], renderTimes: [] },
      getTier: () => world && !reduced && !paused ? world.getTier() : 0,
    };
  }

  return () => {
    destroyed = true;
    stopAutoplay();
    lenisRequest++;
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
    stopLenis?.();
    observer.disconnect();
    resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', visibility);
    reduceMedia.removeEventListener('change', reducedChange);
    finePointer.removeEventListener('change', pointerChange);
    window.removeEventListener('hashchange', scrollToHash);
    window.removeEventListener('pageshow', restorePage);
    window.removeEventListener('scroll', cancelOnScroll);
    window.removeEventListener('wheel', releaseControl);
    window.removeEventListener('touchmove', releaseControl);
    window.removeEventListener('keydown', releaseOnKey);
    chapterListeners.forEach(({ chapter, handler }) => chapter.removeEventListener('click', handler));
    pauseButton?.removeEventListener('click', togglePause);
    media.revert();
    scrollTrigger.kill();
    master.kill();
    world?.dispose();
    delete window.__experience;
  };
}
