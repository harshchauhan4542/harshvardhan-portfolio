/**
 * Ideal (potential) flow around a Joukowski wing section.
 *
 * A circle that passes through (1, 0) maps to a wing shape under z = c + 1/c.
 * The flow past the circle is known exactly, so the flow past the wing is too.
 * Circulation is set by the Kutta condition: air leaves the tail smoothly.
 * Units: free-stream speed is 1 and the chord is about 4.
 */
const MX = -0.1; // circle centre: x sets thickness, y sets camber
const MY = 0.1;
const R = Math.hypot(1 - MX, MY);
const BETA = Math.asin(MY / R);
export const CHORD = 4.02;

export const liftCoefficient = (alpha) => (8 * Math.PI * R * Math.sin(alpha + BETA)) / CHORD;

/** Outline of the wing at angle `alpha` (radians, nose up), as [x, y] points. */
export function wingOutline(alpha, n = 160) {
  const ca = Math.cos(alpha); const sa = Math.sin(alpha);
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const t = (i / n) * Math.PI * 2 - BETA;
    const x = MX + R * Math.cos(t); const y = MY + R * Math.sin(t);
    const m = x * x + y * y;
    const zx = x + x / m; const zy = y - y / m;
    pts.push([zx * ca + zy * sa, zy * ca - zx * sa]);
  }
  return pts;
}

/** Returns a function that writes the air velocity at (x, y) into `out`. */
function velocityField(alpha) {
  const ca = Math.cos(alpha); const sa = Math.sin(alpha);
  const G = 2 * R * Math.sin(alpha + BETA);
  const R2 = R * R;
  return (x, y, out) => {
    // into the wing's own frame
    const zx = x * ca - y * sa; const zy = x * sa + y * ca;
    // undo the map: c = (z ± sqrt(z² - 4)) / 2, keeping the root outside the circle
    const qx = zx * zx - zy * zy - 4; const qy = 2 * zx * zy;
    const qm = Math.hypot(qx, qy);
    const sx = Math.sqrt(Math.max(0, (qm + qx) / 2));
    const sy = Math.sqrt(Math.max(0, (qm - qx) / 2)) * (qy < 0 ? -1 : 1);
    let cx = (zx + sx) / 2; let cy = (zy + sy) / 2;
    const bx = (zx - sx) / 2; const by = (zy - sy) / 2;
    if ((bx - MX) ** 2 + (by - MY) ** 2 > (cx - MX) ** 2 + (cy - MY) ** 2) { cx = bx; cy = by; }
    let dx = cx - MX; let dy = cy - MY;
    let d2 = dx * dx + dy * dy;
    if (d2 < R2 * 1.0004) { // numerical slip inside the wing: back to the surface
      const k = (R * 1.0002) / Math.sqrt(d2 || 1e-9);
      dx *= k; dy *= k; d2 = dx * dx + dy * dy; cx = MX + dx; cy = MY + dy;
    }
    // W = e^(-ia) - R² e^(ia) / d² + iG / d
    const ex = dx * dx - dy * dy; const ey = 2 * dx * dy; const e2 = d2 * d2;
    const wx = ca - (R2 * (ca * ex + sa * ey)) / e2 + (G * dy) / d2;
    const wy = -sa - (R2 * (sa * ex - ca * ey)) / e2 + (G * dx) / d2;
    // divide by the map's slope, 1 - 1/c²
    const c2x = cx * cx - cy * cy; const c2y = 2 * cx * cy; const cm = c2x * c2x + c2y * c2y;
    const jx = 1 - c2x / cm; const jy = c2y / cm; const jm = jx * jx + jy * jy + 1e-5;
    const u = (wx * jx + wy * jy) / jm; const v = -(wy * jx - wx * jy) / jm;
    // and back to the page's frame
    out[0] = u * ca + v * sa; out[1] = v * ca - u * sa;
  };
}

/**
 * Traces streamlines from the left edge of `box` to the right.
 * Each line is a Float32Array of [x, y, travel time, pressure coefficient].
 */
export function traceStreamlines(alpha, box, count, step) {
  const vel = velocityField(alpha);
  const a = [0, 0]; const b = [0, 0];
  const max = Math.ceil(((box.x1 - box.x0) / step) * 1.5);
  const lines = [];
  for (let i = 0; i < count; i += 1) {
    const buf = new Float32Array(max * 4);
    let x = box.x0; let y = box.y0 + ((i + 0.5) / count) * (box.y1 - box.y0);
    let t = 0; let n = 0;
    while (n < max && x < box.x1) {
      vel(x, y, a);
      const s = Math.hypot(a[0], a[1]) + 1e-4;
      const k = n * 4;
      buf[k] = x; buf[k + 1] = y; buf[k + 2] = t; buf[k + 3] = 1 - s * s;
      vel(x + (a[0] / s) * step * 0.5, y + (a[1] / s) * step * 0.5, b);
      const m = Math.hypot(b[0], b[1]) + 1e-4;
      x += (b[0] / m) * step; y += (b[1] / m) * step;
      t += step / Math.max(m, 0.05);
      n += 1;
    }
    lines.push(buf.subarray(0, n * 4));
  }
  return lines;
}
