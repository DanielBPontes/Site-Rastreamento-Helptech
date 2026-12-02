import { describe, expect, it } from 'vitest';
import { clampProgress, localProgress, sceneAtProgress, scenes, sceneWeight } from '../../src/experience/timeline/scenes';
import { lerp, smoothstep } from '../../src/experience/timeline/easing';
import { layerScale, ZoomStack, zoomAtProgress } from '../../src/experience/world/zoom-stack';

describe('narrative continuity and deterministic rewind', () => {
  it('covers the film exactly once, including the last frame', () => {
    expect(scenes[0]!.start).toBe(0);
    expect(scenes.at(-1)!.end).toBe(1);
    for (let i = 1; i < scenes.length; i++) {
      expect(scenes[i]!.start).toBe(scenes[i - 1]!.end);
      expect(scenes[i]!.zoomLog[0]).toBe(scenes[i - 1]!.zoomLog[1]);
    }
    expect(sceneAtProgress(1)).toBe(5);
    expect(sceneAtProgress(-100)).toBe(0);
  });

  it('keeps a visible layer across every scene boundary', () => {
    for (const scene of scenes.slice(1)) {
      for (const p of [scene.start - 0.017, scene.start, scene.start + 0.017]) {
        const weights = scenes.map((_, i) => sceneWeight(p, i));
        expect(weights.reduce((sum, weight) => sum + weight, 0)).toBeCloseTo(1);
        expect(Math.max(...weights)).toBeGreaterThanOrEqual(0.5);
      }
    }
  });

  it('produces identical layers and zoom when retracing the same progress', () => {
    const stack = new ZoomStack();
    const points = Array.from({ length: 101 }, (_, i) => i / 100);
    const forward = points.map((p) => ({ p, zoom: stack.update(p), scene: sceneAtProgress(p), layers: scenes.map((_, i) => sceneWeight(p, i)) }));
    for (const frame of [...forward].reverse()) {
      expect(stack.update(frame.p)).toBe(frame.zoom);
      expect(sceneAtProgress(frame.p)).toBe(frame.scene);
      expect(scenes.map((_, i) => sceneWeight(frame.p, i))).toEqual(frame.layers);
    }
  });

  it('keeps log scale continuous and monotone without astronomical geometry', () => {
    let previous = -Infinity;
    for (let i = 0; i <= 1000; i++) {
      const zoom = zoomAtProgress(i / 1000);
      expect(zoom).toBeGreaterThanOrEqual(previous - Number.EPSILON);
      expect(Number.isFinite(layerScale(zoom, 0))).toBe(true);
      expect(layerScale(zoom, 0)).toBeGreaterThanOrEqual(0.001);
      expect(layerScale(zoom, 0)).toBeLessThanOrEqual(100);
      previous = zoom;
    }
    expect(zoomAtProgress(1)).toBe(7.4);
  });

  it('saturates invalid input and easing endpoints safely', () => {
    expect(clampProgress(NaN)).toBe(0);
    expect(clampProgress(Infinity)).toBe(0);
    expect(clampProgress(2)).toBe(1);
    expect(localProgress(-1, 0.2, 0.4)).toBe(0);
    expect(smoothstep(0.2, 0.4, 1)).toBe(1);
    expect(smoothstep(0.2, 0.4, -1)).toBe(0);
    expect(lerp(4, 8, 0.5)).toBe(6);
  });
});
