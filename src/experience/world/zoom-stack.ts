import { clampProgress, localProgress, scenes } from '../timeline/scenes';
import { lerp } from '../timeline/easing';

/** Logarithmic editorial scale, never astronomical world coordinates. */
export function zoomAtProgress(progress: number): number {
  const p = clampProgress(progress);
  const scene = scenes.find((item) => p <= item.end) ?? scenes[scenes.length - 1]!;
  return lerp(scene.zoomLog[0], scene.zoomLog[1], localProgress(p, scene.start, scene.end));
}

export function layerScale(zoomLog: number, referenceLog: number): number {
  const delta = Number.isFinite(zoomLog) && Number.isFinite(referenceLog) ? referenceLog - zoomLog : 0;
  return Math.min(100, Math.max(0.001, 10 ** delta));
}

export class ZoomStack {
  zoomLog = -1;
  update(progress: number): number {
    this.zoomLog = zoomAtProgress(progress);
    return this.zoomLog;
  }
}
