// Procedural drawing of the glowing cavern: vines, roots, sprouts, trunks, moths,
// butterfly-flowers and segmented shell coils.
// Every function returns an SVG markup string built only from numbers generated here,
// so it is safe to inject. A seeded random generator keeps each scene identical between visits.

export function rng(seed) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

export const SCENE_DEFS = `
  <linearGradient id="hk-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sc-bg-1)"/><stop offset=".55" style="stop-color:var(--sc-bg-2)"/><stop offset="1" style="stop-color:var(--sc-bg-3)"/></linearGradient>
  <radialGradient id="hk-core"><stop offset="0" style="stop-color:var(--sc-core-1)"/><stop offset=".25" style="stop-color:var(--sc-core-2)" stop-opacity=".85"/><stop offset=".6" style="stop-color:var(--sc-core-3)" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--sc-core-4)" stop-opacity="0"/></radialGradient>
  <linearGradient id="hk-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sc-ray)" stop-opacity=".22"/><stop offset="1" style="stop-color:var(--sc-ray)" stop-opacity="0"/></linearGradient>
  <linearGradient id="hk-trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--c-deep)"/><stop offset=".45" style="stop-color:var(--c-trunk)"/><stop offset=".7" style="stop-color:var(--c-trunk-hi)"/><stop offset="1" style="stop-color:var(--c-deep)"/></linearGradient>
  <linearGradient id="hk-root" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c-root)"/><stop offset="1" style="stop-color:var(--c-deep)"/></linearGradient>
  <radialGradient id="hk-pus" cx=".38" cy=".34" r=".7"><stop offset="0" stop-color="#FFF1C8"/><stop offset=".3" stop-color="#FFB24A"/><stop offset=".75" stop-color="#E8641C"/><stop offset="1" stop-color="#7A2408"/></radialGradient>
  <radialGradient id="hk-blob-1"><stop offset="0" style="stop-color:var(--c-glow)"/><stop offset=".45" style="stop-color:var(--c-glow)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--c-glow)" stop-opacity="0"/></radialGradient>
  <radialGradient id="hk-blob-2"><stop offset="0" style="stop-color:var(--c-glow-2)"/><stop offset=".45" style="stop-color:var(--c-glow-2)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--c-glow-2)" stop-opacity="0"/></radialGradient>
  <filter id="hk-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38"/></filter>
  <filter id="hk-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="hk-rough"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
`;

const LEAF = 'M0 0C-5.5-5-6.5-13-1.5-20Q0-22 1.5-20C6.5-13 5.5-5 0 0Z';

function leafPair(x, y, sc, rot, r) {
  const a = 32 + r() * 22;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(sc)})"><path class="lf" d="${LEAF}" transform="rotate(${-a})"/><path class="lf" d="${LEAF}" transform="rotate(${a})"/></g>`;
}

function sprout(x, y, h, r) {
  const lean = (r() - 0.5) * h * 0.6;
  const sc = 0.6 + h / 60;
  const tx = x + lean;
  const ty = y - h;
  const dur = (3 + r() * 3).toFixed(2);
  const del = (-r() * 5).toFixed(2);
  return `<g class="hk-sprout" style="--d:${dur}s;animation-delay:${del}s">` +
    `<path class="stem" d="M${f(x)} ${f(y)}Q${f(x - lean * 0.3)} ${f(y - h * 0.6)} ${f(tx)} ${f(ty)}"/>` +
    leafPair(tx, ty, sc, lean * 0.6, r) +
    (h > 30 && r() > 0.5 ? leafPair(x + lean * 0.45, y - h * 0.55, sc * 0.6, lean, r) : '') +
    '</g>';
}

function trunk(cx, w, r) {
  const L = [];
  const R = [];
  for (let y = -40; y <= 960; y += 80) {
    const off = Math.sin(y / 170 + cx) * w * 0.28 + (r() - 0.5) * 24;
    const bw = w * (0.8 + r() * 0.35) * (y > 760 ? 1 + (y - 760) / 260 : 1);
    L.push([cx + off - bw / 2, y]);
    R.push([cx + off + bw / 2, y]);
  }
  const smooth = (pts) => {
    let d = '';
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1];
      const q = pts[i];
      d += `S${f(p[0] + (q[0] - p[0]) * 0.2)} ${f((p[1] + q[1]) / 2)} ${f(q[0])} ${f(q[1])}`;
    }
    return d;
  };
  const d = `M${f(L[0][0])} ${L[0][1]}${smooth(L)}L${f(R[R.length - 1][0])} ${R[R.length - 1][1]}${smooth(R.slice().reverse())}Z`;
  let bands = '';
  for (let i = 1; i < L.length - 1; i++) {
    const l = L[i];
    const rr = R[i];
    const sag = 10 + r() * 16;
    bands += `<path d="M${f(l[0] + 4)} ${l[1]}Q${f((l[0] + rr[0]) / 2)} ${f(l[1] + sag)} ${f(rr[0] - 4)} ${rr[1]}"/>`;
  }
  let wrap = `M${f(L[0][0])} 0`;
  for (let y = 0; y <= 900; y += 60) wrap += `L${f(cx + Math.sin(y / 46) * w * 0.55 + Math.sin(y / 170 + cx) * w * 0.28)} ${y}`;
  return `<g class="trunk"><path class="trunk__body" d="${d}"/><g class="trunk__bands">${bands}</g><path class="trunk__vine" d="${wrap}"/></g>`;
}

function vine(x, len, r, glowy) {
  let d = `M${f(x)} -10`;
  let leaves = '';
  let px = x;
  const k = r() * 6;
  for (let y = 20; y <= len; y += 22) {
    px = x + Math.sin(y / 38 + k) * 9;
    d += `L${f(px)} ${y}`;
    if (glowy && y > 40 && r() > 0.62) leaves += leafPair(px, y, 0.32 + r() * 0.36, (r() - 0.5) * 80 + 180, r);
  }
  const tip = glowy ? leafPair(px, len + 4, 0.6, 180, r) : '';
  const ooze = r() < 0.45 ? `<g class="hk-infect">${drip(px, len + (glowy ? 16 : 2), r)}</g>` : '';
  const dur = (5 + r() * 4).toFixed(2);
  const del = (-r() * 6).toFixed(2);
  return `<g class="hk-vine" style="--d:${dur}s;animation-delay:${del}s"><path class="vine" d="${d}"/><g>${leaves}${tip}</g>${ooze}</g>`;
}

function roots(y0, n, r, width) {
  let out = '';
  let infect = '';
  for (let i = 0; i < n; i++) {
    let y = y0 + r() * 70;
    let d = `M-40 ${f(y)}`;
    let x = -40;
    while (x < width + 40) {
      const nx = x + 120 + r() * 160;
      const ny = y0 + r() * 80;
      d += `C${f(x + 60)} ${f(y - 40 + r() * 80)} ${f(nx - 60)} ${f(ny - 40 + r() * 80)} ${f(nx)} ${f(ny)}`;
      x = nx;
      y = ny;
    }
    const sw = 8 + r() * 16;
    out += `<path class="root" d="${d}" stroke-width="${sw.toFixed(1)}"/><path class="root-rim" d="${d}" transform="translate(0 -${(sw / 2 - 1).toFixed(1)})"/>`;
    infect += veins(d, r);
  }
  return out + `<g class="hk-infect" filter="url(#hk-glow)">${infect}</g>`;
}

/** A drop of glowing infection that falls from (x, y) and fades. */
function drip(x, y, r) {
  return `<g class="hk-drip" style="--d:${(2.6 + r() * 3).toFixed(2)}s;animation-delay:${(-r() * 5).toFixed(2)}s">` +
    `<path d="M${f(x)} ${f(y)}c-2.6 4.4-3.6 7-3.6 8.6a3.6 3.6 0 0 0 7.2 0c0-1.6-1-4.2-3.6-8.6Z" fill="url(#hk-pus)"/></g>`;
}

/** Orange veins running along a root path. */
function veins(d, r) {
  const a = (14 + r() * 40).toFixed(0);
  const b = (30 + r() * 90).toFixed(0);
  return `<path class="hk-vein" d="${d}" stroke-dasharray="${a} ${b}" stroke-dashoffset="${(r() * 200).toFixed(0)}"/>`;
}

function silhouettes(r) {
  const plant = (x, h, flip) => {
    const s = flip ? -1 : 1;
    const top = 900 - h;
    return `<g transform="translate(${x} 0) scale(${s} 1)">` +
      `<path d="M0 905C6 ${900 - h * 0.5} 30 ${top + 60} 70 ${top + 30}" fill="none" style="stroke:var(--sc-sil)" stroke-width="13" stroke-linecap="round"/>` +
      `<path d="M70 ${top + 30}c34-22 62 6 50 32-10 20-38 18-40 0-2-14 14-18 20-8" fill="none" style="stroke:var(--sc-sil)" stroke-width="10" stroke-linecap="round"/>` +
      `<path d="M14 ${900 - h * 0.45}c-60-40-120-20-150 30 50 6 100-2 150-30Z" style="fill:var(--sc-sil)"/>` +
      `<path d="M26 ${900 - h * 0.7}c50-50 110-46 140-10-50 14-96 18-140 10Z" style="fill:var(--sc-sil)"/>` +
      `<g filter="url(#hk-glow)"><circle cx="112" cy="${top + 64}" r="4" style="fill:var(--c-moth)"/></g></g>`;
  };
  return plant(-10, 300 + r() * 60, false) + plant(140, 180, false) + plant(1610, 340, true) + plant(1460, 200, true) +
    '<path d="M-20 900C200 860 420 892 600 870S1000 860 1200 880 1520 860 1640 880V920H-20Z" style="fill:var(--sc-sil)"/>';
}

// ---------- glowing butterfly-flowers ----------
// four rounded petals (two big upper, two small lower) around a bright core
const PETAL_UP = 'M0 0C-1.5-6-8-15-15-13.5C-20.5-12-19-4.5-11-1.8C-7-.6-3 0 0 0Z';
const PETAL_LOW = 'M0 0C-2.5 2.5-7.5 9.5-11.5 8C-15 6.6-12.5 1.6-6.5.4C-4 0-2 0 0 0Z';
function blossom(x, y, sc, rot) {
  const half = `<path class="bl-petal" d="${PETAL_UP}"/><path class="bl-petal" d="${PETAL_LOW}"/>` +
    `<path class="bl-vein" d="${PETAL_UP}" transform="scale(.5)"/><path class="bl-vein" d="${PETAL_LOW}" transform="scale(.5)"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(sc)})">` +
    `<g class="bl-wings">${half}<g transform="scale(-1 1)">${half}</g></g><circle class="bl-core" r="1.8"/></g>`;
}

/** A thin curving stem with one to three butterfly-flowers, and sometimes a glowing bulb at its foot. */
function bloom(x, y, h, r) {
  const lean = (r() - 0.5) * h * 0.5;
  const tx = x + lean;
  const ty = y - h;
  const sc = 0.9 + h / 80;
  let stems = `<path class="bl-stem" d="M${f(x)} ${f(y)}Q${f(x - lean * 0.4)} ${f(y - h * 0.55)} ${f(tx)} ${f(ty)}"/>`;
  let heads = blossom(tx, ty, sc, lean * 0.4 + (r() - 0.5) * 20);
  const branches = h > 40 ? 1 + Math.floor(r() * 2) : 0;
  for (let i = 0; i < branches; i++) {
    const t = 0.35 + r() * 0.3;
    const bx = x + (tx - x) * t * 0.7;
    const by = y - h * t;
    const dir = i % 2 ? 1 : -1;
    const ex = bx + dir * (20 + r() * 26);
    const ey = by - (22 + r() * 26);
    stems += `<path class="bl-stem" d="M${f(bx)} ${f(by)}Q${f(bx + dir * 4)} ${f(ey + 6)} ${f(ex)} ${f(ey)}"/>`;
    heads += blossom(ex, ey, sc * (0.6 + r() * 0.25), dir * (15 + r() * 25));
  }
  const bulb = r() > 0.55 ? `<circle class="bl-bulb" cx="${f(x + (r() - 0.5) * 14)}" cy="${f(y - 3)}" r="${f(3.5 + r() * 3)}"/>` : '';
  const dur = (4 + r() * 3).toFixed(2);
  const del = (-r() * 6).toFixed(2);
  return `<g class="hk-bloom" style="--d:${dur}s;animation-delay:${del}s">${stems}${bulb}<g class="bl-heads" style="animation-delay:${del}s">${heads}</g></g>`;
}

// ---------- segmented shell coils ----------
/** Path of a spiral that winds inward from radius r0 to r1 over `turns`. */
function spiralPath(cx, cy, r0, r1, turns, a0, dir) {
  const steps = Math.ceil(turns * 40);
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = a0 + dir * t * turns * Math.PI * 2;
    const rad = r0 + (r1 - r0) * t;
    d += `${i ? 'L' : 'M'}${f(cx + Math.cos(a) * rad)} ${f(cy + Math.sin(a) * rad)}`;
  }
  return d;
}

/** Draw a path as a ridged, segmented tube: body, ridges, and a rim of light along one side. */
function tube(d, w) {
  const seg = Math.max(4, w * 0.32);
  return `<g class="shell"><path class="shell__body" d="${d}" stroke-width="${f(w)}"/>` +
    `<path class="shell__band" d="${d}" stroke-width="${f(w * 0.94)}" stroke-dasharray="${f(seg * 0.28)} ${f(seg)}"/>` +
    `<path class="shell__hi" d="${d}" stroke-width="${f(Math.max(1.4, w * 0.08))}" transform="translate(${f(-w * 0.22)} ${f(-w * 0.22)})"/></g>`;
}

function coil(cx, cy, size, r) {
  const turns = 1.1 + r() * 0.6;
  const dir = r() < 0.5 ? 1 : -1;
  return tube(spiralPath(cx, cy, size, size * 0.18, turns, r() * Math.PI * 2, dir), size * 0.32);
}

/** A segmented tendril hanging from the top that curls up at its tip. */
function tendril(x, len, w, r) {
  const k = r() * 6;
  let d = `M${f(x)} -20`;
  let px = x;
  for (let y = 0; y <= len; y += 20) {
    px = x + Math.sin(y / 70 + k) * 14;
    d += `L${f(px)} ${y}`;
  }
  const dir = r() < 0.5 ? 1 : -1;
  const rad = 16 + r() * 14;
  const curl = spiralPath(px + dir * rad, len, rad, rad * 0.25, 0.9, dir > 0 ? Math.PI : 0, -dir).replace(/^M/, 'L');
  return tube(d + curl, w);
}

function moths(n, r, box) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = box[0] + r() * box[2];
    const y = box[1] + r() * box[3];
    const rx = 60 + r() * 140;
    const ry = 30 + r() * 70;
    const path = `M${f(x)} ${f(y)}c${f(rx)} ${f(-ry)} ${f(rx * 1.6)} ${f(ry * 0.6)} ${f(rx * 0.6)} ${f(ry)}s${f(-rx * 1.6)} ${f(-ry * 0.2)} ${f(-rx * 0.6)} ${f(-ry)}z`;
    out += `<g class="moth"><animateMotion dur="${(14 + r() * 14).toFixed(1)}s" repeatCount="indefinite" rotate="auto" path="${path}"/>` +
      `<g class="moth__wings" style="animation-duration:${(0.25 + r() * 0.2).toFixed(2)}s">` +
      '<ellipse cx="0" cy="-5" rx="3.2" ry="6" transform="rotate(-25)"/><ellipse cx="0" cy="5" rx="3.2" ry="6" transform="rotate(25)"/>' +
      '<ellipse cx="-4" cy="-4" rx="2" ry="3.6" transform="rotate(-50)"/><ellipse cx="-4" cy="4" rx="2" ry="3.6" transform="rotate(50)"/>' +
      '</g><circle r="1.3" fill="#fff"/></g>';
  }
  return out;
}

/** Full cavern for page headers: returns the markup of each depth layer. */
export function cavernLayers({ seed = 7, small = false, light = [1080, 470] } = {}) {
  const r = rng(seed);
  const [lx, ly] = light;
  let back = '<rect width="1600" height="900" fill="url(#hk-bg)"/>';
  back += '<g filter="url(#hk-soft)" opacity=".9">' +
    `<ellipse cx="${lx}" cy="${ly}" rx="380" ry="320" style="fill:var(--sc-haze-1)" opacity=".55"/>` +
    `<ellipse cx="${lx - 40}" cy="${ly - 90}" rx="160" ry="130" style="fill:var(--sc-haze-2)" opacity=".5"/>` +
    `<ellipse cx="${lx + 80}" cy="${ly + 130}" rx="180" ry="120" style="fill:var(--sc-haze-3)" opacity=".42"/>` +
    `<ellipse cx="${lx - 220}" cy="${ly + 50}" rx="120" ry="160" style="fill:var(--sc-haze-4)" opacity=".3"/>` +
    '<ellipse cx="1240" cy="300" rx="140" ry="220" style="fill:var(--sc-haze-5)" opacity=".4"/></g>';
  back += `<ellipse cx="${lx - 35}" cy="${ly - 85}" rx="80" ry="64" fill="url(#hk-core)" opacity=".8"/>`;
  back += `<ellipse cx="${lx + 85}" cy="${ly + 135}" rx="96" ry="62" fill="url(#hk-core)" opacity=".55"/>`;
  back += '<g class="hk-rays">';
  for (let i = 0; i < 6; i++) {
    const rx = 380 + i * 150 + r() * 60;
    const rw = 40 + r() * 70;
    back += `<path style="animation-delay:${(-i * 1.3).toFixed(1)}s" d="M${f(rx)} -20h${f(rw)}L${f(rx + rw + 260)} 900h${f(-rw * 2.2)}Z" fill="url(#hk-ray)"/>`;
  }
  back += '</g>';

  let mid = trunk(150, 230, r) + trunk(1420, 250, r) + trunk(1180, 120, r);
  mid += `<g class="hk-coils">${coil(20, 470, 170, r)}${coil(1600, 380, 190, r)}${small ? '' : coil(1450, 760, 110, r)}</g>`;
  mid += `<g class="hk-tendrils">${tendril(480 + r() * 120, 180 + r() * 120, 22, r)}${tendril(1240 + r() * 120, 140 + r() * 140, 26, r)}</g>`;
  mid += '<g class="hk-vines-back">';
  for (let i = 0; i < (small ? 8 : 14); i++) mid += vine(300 + r() * 1200, 100 + r() * 320, r, false);
  mid += '</g><g filter="url(#hk-glow)">';
  for (let i = 0; i < (small ? 5 : 9); i++) mid += vine(560 + r() * 1000, 80 + r() * 260, r, true);
  for (let i = 0; i < 10; i++) mid += sprout(60 + r() * 220, 300 + r() * 450, 10 + r() * 16, r);
  for (let i = 0; i < 10; i++) mid += sprout(1320 + r() * 200, 260 + r() * 480, 10 + r() * 16, r);
  mid += '</g>';

  let ground = roots(800, 6, r, 1600) + '<g filter="url(#hk-glow)">';
  for (let i = 0; i < (small ? 30 : 64); i++) {
    const gx = r() * 1600;
    ground += sprout(gx, 830 + r() * 50, 12 + r() * (gx > 560 && gx < 1300 ? 26 : 42), r);
  }
  for (let i = 0; i < (small ? 3 : 7); i++) {
    const bx = r() < 0.5 ? 40 + r() * 480 : 1080 + r() * 500;
    ground += bloom(bx, 850 + r() * 30, 60 + r() * 90, r);
  }
  ground += moths(small ? 3 : 6, r, [500, 150, 900, 550]) + '</g>';

  return [
    { depth: 0.05, svg: back },
    { depth: 0.18, svg: mid },
    { depth: 0.32, svg: ground },
    { depth: 0.6, svg: silhouettes(r) },
  ];
}

/** Hanging vines along the top of a section. */
export function canopy(seed, small = false) {
  const r = rng(seed);
  let g = `<ellipse cx="${f(200 + r() * 1200)}" cy="120" rx="380" ry="130" fill="url(#hk-blob-1)" opacity=".3"/>`;
  for (let i = 0; i < (small ? 6 : 12); i++) {
    const x = r() * 1600;
    const edge = x < 260 || x > 1340;
    g += vine(x, edge ? 120 + r() * 200 : 40 + r() * 70, r, false);
  }
  g += '<g filter="url(#hk-glow)">';
  for (let i = 0; i < (small ? 4 : 8); i++) {
    const side = r() < 0.5 ? r() * 260 : 1340 + r() * 260;
    g += vine(side, 90 + r() * 200, r, true);
  }
  g += `<g class="hk-coils">${coil(r() < 0.5 ? -30 : 1630, 40 + r() * 60, 80 + r() * 40, r)}</g>`;
  g += `<g class="hk-tendrils">${tendril(r() < 0.5 ? 60 + r() * 160 : 1380 + r() * 160, 110 + r() * 90, 16, r)}</g>`;
  for (let i = 0; i < (small ? 2 : 4); i++) g += vine(400 + r() * 800, 40 + r() * 50, r, true);
  return g + '</g>';
}

/** Roots and glowing sprouts along the bottom of a section. */
export function floor(seed, small = false) {
  const r = rng(seed);
  let g = `<ellipse cx="${f(300 + r() * 1000)}" cy="150" rx="400" ry="105" fill="url(#hk-blob-2)" opacity=".24"/>`;
  // roots straddle the section's bottom edge (the svg overflows), so the next
  // section's vines hang from the same branch the sprouts grow on
  g += roots(186, 4, r, 1600) + '<g filter="url(#hk-glow)">';
  for (let i = 0; i < (small ? 20 : 44); i++) {
    const x = r() * 1600;
    const edge = x < 300 || x > 1300;
    g += sprout(x, 184 + r() * 22, (edge ? 16 : 8) + r() * (edge ? 34 : 18), r);
  }
  for (let i = 0; i < (small ? 2 : 5); i++) {
    const x = r() < 0.5 ? 20 + r() * 300 : 1280 + r() * 300;
    g += bloom(x, 190 + r() * 12, 50 + r() * 60, r);
  }
  g += moths(small ? 1 : 2, r, [100, 30, 1400, 90]) + '</g>';
  return g;
}

/** Faint, fixed cavern behind the whole page (desktop). */
export function backdrop(seed = 33) {
  const r = rng(seed);
  let g = '<ellipse cx="120" cy="520" rx="290" ry="420" fill="url(#hk-blob-1)" opacity=".55"/>' +
    '<ellipse cx="1500" cy="340" rx="310" ry="440" fill="url(#hk-blob-1)" opacity=".55"/>' +
    '<ellipse cx="1460" cy="760" rx="240" ry="210" fill="url(#hk-blob-2)" opacity=".32"/>' +
    '<ellipse cx="160" cy="180" rx="210" ry="180" fill="url(#hk-blob-2)" opacity=".26"/>';
  g += `<g class="hk-coils">${coil(90, 120, 190, r)}${coil(1530, 780, 200, r)}${coil(1500, 90, 120, r)}${coil(70, 820, 130, r)}</g>`;
  g += trunk(40, 170, r) + trunk(1570, 190, r);
  for (let i = 0; i < 6; i++) g += vine(r() * 240, 120 + r() * 260, r, false);
  for (let i = 0; i < 6; i++) g += vine(1360 + r() * 240, 120 + r() * 260, r, false);
  g += '<g filter="url(#hk-glow)">';
  for (let i = 0; i < 4; i++) g += vine(80 + r() * 200, 90 + r() * 220, r, true);
  for (let i = 0; i < 4; i++) g += vine(1380 + r() * 200, 90 + r() * 220, r, true);
  for (let i = 0; i < 8; i++) g += sprout(20 + r() * 120, 260 + r() * 560, 8 + r() * 14, r);
  for (let i = 0; i < 8; i++) g += sprout(1480 + r() * 110, 200 + r() * 600, 8 + r() * 14, r);
  for (let i = 0; i < 3; i++) g += bloom(30 + r() * 140, 420 + r() * 420, 60 + r() * 60, r);
  for (let i = 0; i < 3; i++) g += bloom(1450 + r() * 130, 380 + r() * 460, 60 + r() * 60, r);
  return g + '</g>';
}
