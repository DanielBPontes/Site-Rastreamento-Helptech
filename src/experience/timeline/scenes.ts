export type SceneDefinition = {
  id: string;
  label: string;
  start: number;
  end: number;
  zoomLog: readonly [number, number];
  desktop: { x: number; y: number; scale: number };
  mobile: { x: number; y: number; scale: number };
};

/** Normalized time is shared by the camera, layers, text and chapters. */
export const scenes: readonly SceneDefinition[] = [
  { id: 'cena-1', label: 'O dispositivo', start: 0, end: 0.14, zoomLog: [-1, -0.95], desktop: { x: 2.2, y: 0.15, scale: 1 }, mobile: { x: 0, y: 1.15, scale: 0.63 } },
  { id: 'cena-2', label: 'A integração', start: 0.14, end: 0.32, zoomLog: [-0.95, 1], desktop: { x: 2.2, y: 0, scale: 1 }, mobile: { x: 0, y: 1.15, scale: 0.63 } },
  { id: 'cena-3', label: 'A conexão', start: 0.32, end: 0.46, zoomLog: [1, 1.6], desktop: { x: 2.2, y: 0, scale: 1 }, mobile: { x: 0, y: 1.15, scale: 0.63 } },
  { id: 'cena-4', label: 'O caminho', start: 0.46, end: 0.68, zoomLog: [1.6, 5.2], desktop: { x: 2.2, y: 0, scale: 1 }, mobile: { x: 0, y: 1.15, scale: 0.63 } },
  { id: 'cena-5', label: 'A distância', start: 0.68, end: 0.86, zoomLog: [5.2, 7.2], desktop: { x: 2.2, y: 0, scale: 1 }, mobile: { x: 0, y: 1.15, scale: 0.63 } },
  { id: 'cena-6', label: 'O que importa', start: 0.86, end: 1, zoomLog: [7.2, 7.4], desktop: { x: 2.2, y: 0, scale: 1 }, mobile: { x: 0, y: 1.15, scale: 0.63 } },
];

export function clampProgress(progress: number): number {
  return Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
}

export function sceneAtProgress(progress: number): number {
  const p = clampProgress(progress);
  return scenes.findIndex((scene, i) => p >= scene.start && (p < scene.end || i === scenes.length - 1));
}

export function localProgress(progress: number, start: number, end: number): number {
  return clampProgress((progress - start) / Math.max(Number.EPSILON, end - start));
}

export function sceneWeight(progress: number, index: number, overlap = 0.018): number {
  const scene = scenes[index];
  if (!scene) return 0;
  const enter = index === 0 ? 1 : localProgress(progress, scene.start - overlap, scene.start + overlap);
  const leave = index === scenes.length - 1 ? 1 : 1 - localProgress(progress, scene.end - overlap, scene.end + overlap);
  return Math.min(enter, leave);
}
