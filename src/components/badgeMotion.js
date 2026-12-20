export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function badgeEntranceState(index, limits) {
  return {
    x: 0,
    y: 0,
    vx: (index % 2 === 0 ? 1 : -1) * Math.min(6, limits.x * .1),
    vy: 0,
  };
}

// A bounded spring in badge-local pixels. Substeps keep its behavior consistent
// on both high-refresh displays and slower frames, without an idle animation loop.
export function advanceBadgeSpring(state, elapsedMs, limits) {
  const steps = Math.max(1, Math.ceil(clamp(elapsedMs, 0, 32) / 8));
  const dt = clamp(elapsedMs, 0, 32) / steps / (1000 / 60);
  let { x, y, vx, vy } = state;
  for (let step = 0; step < steps; step += 1) {
    vx = (vx - x * .014 * dt) * Math.pow(.95, dt);
    vy = (vy - y * .014 * dt) * Math.pow(.95, dt);
    const nextX = x + vx * dt;
    const nextY = y + vy * dt;
    x = clamp(nextX, -limits.x, limits.x);
    y = clamp(nextY, limits.minY, limits.maxY);
    if (x !== nextX) vx *= -.3;
    if (y !== nextY) vy *= -.3;
  }
  const settled = Math.max(Math.abs(x), Math.abs(y), Math.abs(vx), Math.abs(vy)) < .12;
  return settled ? { x: 0, y: 0, vx: 0, vy: 0, settled } : { x, y, vx, vy, settled };
}

export function badgeTetherPath(width, length, x, y) {
  const anchor = width / 2;
  const endY = length + y;
  return `M ${anchor} 0 C ${anchor} ${endY * .35}, ${anchor + x * .75} ${endY * .72}, ${anchor + x} ${endY}`;
}
