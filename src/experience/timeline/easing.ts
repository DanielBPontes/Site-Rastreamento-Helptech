export const easing = {
  camera: 'power2.inOut',
  reveal: 'power3.out',
  linear: 'none',
} as const;

/** The same quiet curve is used for geometric layer handoffs. */
export function smoothstep(start: number, end: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - start) / Math.max(Number.EPSILON, end - start)));
  return t * t * (3 - 2 * t);
}

export function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}
