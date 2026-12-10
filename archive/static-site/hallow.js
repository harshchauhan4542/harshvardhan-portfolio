/* "Hallow" theme extras: drifting spores, cavern scenery, soul vessel,
   lantern beetle guide and an optional ambient sound (off by default). */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('hallow')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstChild;
  }

  /* ---------- Glowing cavern scene (drawn procedurally) ---------- */
  var small = window.innerWidth < 760;
  function rng(seed) {                       // repeatable random numbers so the scene looks the same each visit
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function f(n) { return Math.round(n * 10) / 10; }

  // shared gradients and filters
  document.body.appendChild(el(
    '<svg class="hk-defs" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="hk-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040915"/><stop offset=".55" stop-color="#0A1D38"/><stop offset="1" stop-color="#03060C"/></linearGradient>' +
      '<radialGradient id="hk-core"><stop offset="0" stop-color="#EAF8FF"/><stop offset=".25" stop-color="#9ED8FF" stop-opacity=".85"/><stop offset=".6" stop-color="#3E8FD0" stop-opacity=".35"/><stop offset="1" stop-color="#1B4E86" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="hk-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFEFFF" stop-opacity=".22"/><stop offset="1" stop-color="#CFEFFF" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="hk-trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050A14"/><stop offset=".45" stop-color="#132845"/><stop offset=".7" stop-color="#1B3559"/><stop offset="1" stop-color="#07101E"/></linearGradient>' +
      '<linearGradient id="hk-root" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A3256"/><stop offset="1" stop-color="#050A12"/></linearGradient>' +
      '<filter id="hk-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38"/></filter>' +
      '<filter id="hk-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '</defs></svg>'
  ));

  var LEAF = 'M0 0C-5.5-5-6.5-13-1.5-20Q0-22 1.5-20C6.5-13 5.5-5 0 0Z';
  function leafPair(x, y, sc, rot, r) {
    var a = 32 + r() * 22;
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(rot) + ') scale(' + f(sc) + ')">' +
      '<path class="lf" d="' + LEAF + '" transform="rotate(' + (-a) + ')"/>' +
      '<path class="lf" d="' + LEAF + '" transform="rotate(' + a + ')"/>' +
      '</g>';
  }
  function sprout(x, y, h, r) {
    var lean = (r() - 0.5) * h * 0.6, sc = 0.6 + h / 60;
    var tx = x + lean, ty = y - h;
    var dur = (3 + r() * 3).toFixed(2), del = (-r() * 5).toFixed(2);
    return '<g class="hk-sprout" style="--d:' + dur + 's;animation-delay:' + del + 's">' +
      '<path class="stem" d="M' + f(x) + ' ' + f(y) + 'Q' + f(x - lean * 0.3) + ' ' + f(y - h * 0.6) + ' ' + f(tx) + ' ' + f(ty) + '"/>' +
      leafPair(tx, ty, sc, lean * 0.6, r) +
      (h > 30 && r() > 0.5 ? leafPair(x + lean * 0.45, y - h * 0.55, sc * 0.6, lean, r) : '') +
      '</g>';
  }
  function trunk(cx, w, r) {
    var L = [], R = [], bands = '', y;
    for (y = -40; y <= 960; y += 80) {
      var off = Math.sin(y / 170 + cx) * w * 0.28 + (r() - 0.5) * 24;
      var bw = w * (0.8 + r() * 0.35) * (y > 760 ? 1 + (y - 760) / 260 : 1);
      L.push([cx + off - bw / 2, y]); R.push([cx + off + bw / 2, y]);
    }
    function smooth(pts) {
      var d = '';
      for (var i = 1; i < pts.length; i++) {
        var p = pts[i - 1], q = pts[i];
        d += 'S' + f(p[0] + (q[0] - p[0]) * 0.2) + ' ' + f((p[1] + q[1]) / 2) + ' ' + f(q[0]) + ' ' + f(q[1]);
      }
      return d;
    }
    var d = 'M' + f(L[0][0]) + ' ' + L[0][1] + smooth(L) + 'L' + f(R[R.length - 1][0]) + ' ' + R[R.length - 1][1] +
      smooth(R.slice().reverse()) + 'Z';
    for (var i = 1; i < L.length - 1; i++) {      // carved, segmented bands
      var l = L[i], rr = R[i], sag = 10 + r() * 16;
      bands += '<path d="M' + f(l[0] + 4) + ' ' + l[1] + 'Q' + f((l[0] + rr[0]) / 2) + ' ' + f(l[1] + sag) + ' ' + f(rr[0] - 4) + ' ' + rr[1] + '"/>';
    }
    var wrap = 'M' + f(L[0][0]) + ' 0';
    for (y = 0; y <= 900; y += 60) wrap += 'L' + f(cx + Math.sin(y / 46) * w * 0.55 + Math.sin(y / 170 + cx) * w * 0.28) + ' ' + y;
    return '<g class="trunk"><path class="trunk__body" d="' + d + '"/><g class="trunk__bands">' + bands + '</g>' +
      '<path class="trunk__vine" d="' + wrap + '"/></g>';
  }
  function vine(x, len, r, glowy) {
    var d = 'M' + f(x) + ' -10', leaves = '', y, px = x, k = r() * 6;
    for (y = 20; y <= len; y += 22) {
      px = x + Math.sin(y / 38 + k) * 9;
      d += 'L' + f(px) + ' ' + y;
      if (glowy && y > 40 && r() > 0.62) leaves += leafPair(px, y, 0.32 + r() * 0.36, (r() - 0.5) * 80 + 180, r);
    }
    var tip = glowy ? leafPair(px, len + 4, 0.6, 180, r) : '';
    var dur = (5 + r() * 4).toFixed(2), del = (-r() * 6).toFixed(2);
    return '<g class="hk-vine" style="--d:' + dur + 's;animation-delay:' + del + 's"><path class="vine" d="' + d + '"/>' +
      '<g class="glowleaves">' + leaves + tip + '</g></g>';
  }
  function roots(y0, n, r, width) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var y = y0 + r() * 70, d = 'M-40 ' + f(y), x = -40;
      while (x < width + 40) {
        var nx = x + 120 + r() * 160, ny = y0 + r() * 80;
        d += 'C' + f(x + 60) + ' ' + f(y - 40 + r() * 80) + ' ' + f(nx - 60) + ' ' + f(ny - 40 + r() * 80) + ' ' + f(nx) + ' ' + f(ny);
        x = nx; y = ny;
      }
      var sw = (8 + r() * 16).toFixed(1);
      out += '<path class="root" d="' + d + '" stroke-width="' + sw + '"/><path class="root-rim" d="' + d + '" transform="translate(0 -' + (sw / 2 - 1).toFixed(1) + ')"/>';
    }
    return out;
  }
  function silhouettes(r) {
    function plant(x, h, flip) {
      var s = flip ? -1 : 1, top = 900 - h;
      return '<g transform="translate(' + x + ' 0) scale(' + s + ' 1)">' +
        '<path d="M0 905C6 ' + (900 - h * 0.5) + ' 30 ' + (top + 60) + ' 70 ' + (top + 30) + '" fill="none" stroke="#020307" stroke-width="13" stroke-linecap="round"/>' +
        // a curled frond tip
        '<path d="M70 ' + (top + 30) + 'c34-22 62 6 50 32-10 20-38 18-40 0-2-14 14-18 20-8" fill="none" stroke="#020307" stroke-width="10" stroke-linecap="round"/>' +
        // two drooping broad leaves on the stalk
        '<path d="M14 ' + (900 - h * 0.45) + 'c-60-40-120-20-150 30 50 6 100-2 150-30Z" fill="#020307"/>' +
        '<path d="M26 ' + (900 - h * 0.7) + 'c50-50 110-46 140-10-50 14-96 18-140 10Z" fill="#020307"/>' +
        // glowing bud
        '<g filter="url(#hk-glow)"><circle cx="112" cy="' + (top + 64) + '" r="4" fill="#BFEAFF"/></g>' +
        '</g>';
    }
    return plant(-10, 300 + r() * 60, false) + plant(140, 180, false) + plant(1610, 340, true) + plant(1460, 200, true) +
      '<path d="M-20 900C200 860 420 892 600 870S1000 860 1200 880 1520 860 1640 880V920H-20Z" fill="#020307"/>';
  }
  function moths(n, r, box) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var x = box[0] + r() * box[2], y = box[1] + r() * box[3], rx = 60 + r() * 140, ry = 30 + r() * 70;
      var path = 'M' + f(x) + ' ' + f(y) + 'c' + f(rx) + ' ' + f(-ry) + ' ' + f(rx * 1.6) + ' ' + f(ry * 0.6) + ' ' + f(rx * 0.6) + ' ' + f(ry) +
        's' + f(-rx * 1.6) + ' ' + f(-ry * 0.2) + ' ' + f(-rx * 0.6) + ' ' + f(-ry) + 'z';
      var dur = (14 + r() * 14).toFixed(1);
      out += '<g class="moth"><animateMotion dur="' + dur + 's" repeatCount="indefinite" rotate="auto" path="' + path + '"/>' +
        '<g class="moth__wings" style="animation-duration:' + (0.25 + r() * 0.2).toFixed(2) + 's">' +
          '<ellipse cx="0" cy="-5" rx="3.2" ry="6" transform="rotate(-25)"/><ellipse cx="0" cy="5" rx="3.2" ry="6" transform="rotate(25)"/>' +
          '<ellipse cx="-4" cy="-4" rx="2" ry="3.6" transform="rotate(-50)"/><ellipse cx="-4" cy="4" rx="2" ry="3.6" transform="rotate(50)"/>' +
        '</g><circle r="1.3" fill="#fff"/></g>';
    }
    return out;
  }

  function buildHeroScene() {
    var r = rng(7), i;
    var back = '', mid = '', ground = '', fore;
    // backdrop light and mist
    back += '<rect width="1600" height="900" fill="url(#hk-bg)"/>';
    back += '<g filter="url(#hk-soft)" opacity=".9">' +
      '<ellipse cx="1080" cy="470" rx="380" ry="320" fill="#2C6FB0" opacity=".55"/>' +
      '<ellipse cx="1040" cy="380" rx="160" ry="130" fill="#BFE6FF" opacity=".5"/>' +
      '<ellipse cx="1160" cy="600" rx="180" ry="120" fill="#8FD0FF" opacity=".42"/>' +
      '<ellipse cx="860" cy="520" rx="120" ry="160" fill="#5BA8E8" opacity=".3"/>' +
      '<ellipse cx="1240" cy="300" rx="140" ry="220" fill="#2B5E96" opacity=".4"/>' +
    '</g>';
    back += '<ellipse cx="1045" cy="385" rx="80" ry="64" fill="url(#hk-core)" opacity=".8"/>';
    back += '<ellipse cx="1165" cy="605" rx="96" ry="62" fill="url(#hk-core)" opacity=".55"/>';
    back += '<g class="hk-rays">';
    for (i = 0; i < 6; i++) {
      var rx = 380 + i * 150 + r() * 60, rw = 40 + r() * 70;
      back += '<path style="animation-delay:' + (-i * 1.3).toFixed(1) + 's" d="M' + f(rx) + ' -20h' + f(rw) + 'L' + f(rx + rw + 260) + ' 900h' + f(-rw * 2.2) + 'Z" fill="url(#hk-ray)"/>';
    }
    back += '</g>';
    // trunks and back vines
    mid += trunk(150, 230, r) + trunk(1420, 250, r) + trunk(1180, 120, r);
    mid += '<g class="hk-vines-back">';
    for (i = 0; i < (small ? 8 : 14); i++) mid += vine(300 + r() * 1200, 100 + r() * 320, r, false);
    mid += '</g><g class="hk-glowlayer" filter="url(#hk-glow)">';
    for (i = 0; i < (small ? 5 : 9); i++) mid += vine(560 + r() * 1000, 80 + r() * 260, r, true);
    // sprouts clinging to the trunks
    for (i = 0; i < 10; i++) mid += sprout(60 + r() * 220, 300 + r() * 450, 10 + r() * 16, r);
    for (i = 0; i < 10; i++) mid += sprout(1320 + r() * 200, 260 + r() * 480, 10 + r() * 16, r);
    mid += '</g>';
    // ground: tangled roots and glowing undergrowth
    ground += roots(800, 6, r, 1600);
    ground += '<g class="hk-glowlayer" filter="url(#hk-glow)">';
    for (i = 0; i < (small ? 30 : 64); i++) {
      var gx = r() * 1600;
      ground += sprout(gx, 830 + r() * 50, 12 + r() * (gx > 560 && gx < 1300 ? 26 : 42), r);
    }
    ground += moths(small ? 3 : 6, r, [500, 150, 900, 550]) + '</g>';
    fore = silhouettes(r);

    function layer(depth, inner) {
      return '<div class="hk-layer" data-depth="' + depth + '"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">' + inner + '</svg></div>';
    }
    return '<div class="hk-scene" aria-hidden="true">' +
      layer(0.05, back) + layer(0.18, mid) + layer(0.32, ground) + layer(0.6, fore) +
      '<div class="hk-scene__shade"></div></div>';
  }

  function buildUndergrowth() {
    var r = rng(21), i, g = '';
    g += roots(120, 4, r, 1600);
    g += '<g class="hk-glowlayer" filter="url(#hk-glow)">';
    for (i = 0; i < (small ? 24 : 50); i++) g += sprout(r() * 1600, 150 + r() * 40, 10 + r() * 34, r);
    g += moths(small ? 1 : 3, r, [200, 20, 1200, 80]) + '</g>';
    g += '<path d="M-20 200C300 176 600 196 900 182S1400 186 1640 180V230H-20Z" fill="#020307"/>';
    return '<div class="hk-under" aria-hidden="true"><svg viewBox="0 0 1600 220" preserveAspectRatio="xMidYMax slice">' + g + '</svg></div>';
  }

  function buildBackdrop() {
    var r = rng(33), i, g = '';
    g += '<g filter="url(#hk-soft)">' +
      '<ellipse cx="120" cy="520" rx="200" ry="300" fill="#1E4F86" opacity=".45"/>' +
      '<ellipse cx="1500" cy="340" rx="220" ry="320" fill="#1E4F86" opacity=".45"/>' +
      '<ellipse cx="1460" cy="760" rx="160" ry="140" fill="#6FB8F0" opacity=".25"/>' +
      '<ellipse cx="160" cy="180" rx="140" ry="120" fill="#6FB8F0" opacity=".2"/>' +
    '</g>';
    g += trunk(40, 170, r) + trunk(1570, 190, r);
    for (i = 0; i < 6; i++) g += vine(r() * 240, 120 + r() * 260, r, false);
    for (i = 0; i < 6; i++) g += vine(1360 + r() * 240, 120 + r() * 260, r, false);
    g += '<g filter="url(#hk-glow)">';
    for (i = 0; i < 4; i++) g += vine(80 + r() * 200, 90 + r() * 220, r, true);
    for (i = 0; i < 4; i++) g += vine(1380 + r() * 200, 90 + r() * 220, r, true);
    for (i = 0; i < 8; i++) g += sprout(20 + r() * 120, 260 + r() * 560, 8 + r() * 14, r);
    for (i = 0; i < 8; i++) g += sprout(1480 + r() * 110, 200 + r() * 600, 8 + r() * 14, r);
    g += '</g>';
    return '<div class="hk-backdrop" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">' + g + '</svg></div>';
  }
  if (!small) document.body.insertBefore(el(buildBackdrop()), document.body.firstChild);

  // every section gets its own canopy of vines and a floor of glowing sprouts
  function buildCanopy(seed) {
    var r = rng(seed), i, g = '';
    g += '<g filter="url(#hk-soft)"><ellipse cx="' + f(200 + r() * 1200) + '" cy="40" rx="260" ry="90" fill="#2C6FB0" opacity=".28"/></g>';
    g += '<path d="M-20 -10H1620V14C1500 30 1420 10 1300 26S1000 8 860 22 520 6 380 24 120 8 -20 22Z" fill="#050A14"/>';
    for (i = 0; i < (small ? 6 : 12); i++) {            // dark back vines, long at the edges, short in the middle
      var x = r() * 1600, edge = x < 260 || x > 1340;
      g += vine(x, edge ? 120 + r() * 200 : 40 + r() * 70, r, false);
    }
    g += '<g filter="url(#hk-glow)">';
    for (i = 0; i < (small ? 4 : 8); i++) {
      var side = r() < 0.5 ? r() * 260 : 1340 + r() * 260;
      g += vine(side, 90 + r() * 200, r, true);
    }
    for (i = 0; i < (small ? 2 : 4); i++) g += vine(400 + r() * 800, 40 + r() * 50, r, true);
    g += '</g>';
    return '<div class="hk-canopy" aria-hidden="true"><svg viewBox="0 0 1600 320" preserveAspectRatio="xMidYMin slice">' + g + '</svg></div>';
  }
  function buildFloor(seed) {
    var r = rng(seed), i, g = '';
    g += '<g filter="url(#hk-soft)"><ellipse cx="' + f(300 + r() * 1000) + '" cy="210" rx="300" ry="70" fill="#3E8FD0" opacity=".22"/></g>';
    g += roots(130, 4, r, 1600);
    g += '<g filter="url(#hk-glow)">';
    for (i = 0; i < (small ? 20 : 44); i++) {
      var x = r() * 1600, edge = x < 300 || x > 1300;
      g += sprout(x, 160 + r() * 30, (edge ? 16 : 8) + r() * (edge ? 34 : 18), r);
    }
    g += moths(small ? 1 : 2, r, [100, 30, 1400, 90]) + '</g>';
    g += '<path d="M-20 210C300 186 600 204 900 192S1400 196 1640 190V240H-20Z" fill="#03060C"/>';
    return '<div class="hk-floor" aria-hidden="true"><svg viewBox="0 0 1600 220" preserveAspectRatio="xMidYMax slice">' + g + '</svg></div>';
  }
  ['.statement', '#experience', '#projects', '#work', '#concepts', '#about', '#faq', '.contact'].forEach(function (sel, k) {
    var sec = document.querySelector(sel);
    if (!sec) return;
    sec.classList.add('hk-env');
    sec.insertBefore(el(buildCanopy(100 + k * 7)), sec.firstChild);
    if (sel !== '.contact') sec.appendChild(el(buildFloor(200 + k * 11)));
  });

  var hero = document.querySelector('.hero');
  if (hero) hero.insertBefore(el(buildHeroScene()), hero.firstChild);
  var contactSec = document.querySelector('.contact');
  if (contactSec) contactSec.appendChild(el(buildUndergrowth()));

  // depth: layers drift with the mouse and scroll at different speeds
  var layers = Array.prototype.slice.call(document.querySelectorAll('.hk-layer'));
  if (layers.length && !reduce) {
    var tmx = 0, tmy = 0, cmx = 0, cmy = 0, heroH = hero.offsetHeight;
    window.addEventListener('resize', function () { heroH = hero.offsetHeight; });
    if (window.matchMedia('(hover: hover)').matches) {
      window.addEventListener('mousemove', function (e) {
        tmx = e.clientX / window.innerWidth - 0.5; tmy = e.clientY / window.innerHeight - 0.5;
      }, { passive: true });
    }
    (function drift() {
      cmx += (tmx - cmx) * 0.05; cmy += (tmy - cmy) * 0.05;
      var sy = Math.min(window.scrollY, heroH);
      if (window.scrollY < heroH + 200) {
        for (var i = 0; i < layers.length; i++) {
          var dp = +layers[i].dataset.depth;
          layers[i].style.transform = 'translate3d(' + f(-cmx * dp * 60) + 'px,' + f(-cmy * dp * 30 + sy * dp * 0.5) + 'px,0)';
        }
      }
      requestAnimationFrame(drift);
    })();
  }

  /* ---------- Spores ---------- */
  if (!reduce) {
    var canvas = document.createElement('canvas');
    canvas.className = 'hk-spores';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var spores = [];
    var COUNT = window.innerWidth < 700 ? 26 : 52;
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(anywhere) {
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 10,
        r: 0.6 + Math.random() * 1.9,
        vy: 0.12 + Math.random() * 0.35,
        sway: 0.4 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.15
      };
    }
    size();
    for (var i = 0; i < COUNT; i++) spores.push(spawn(true));
    window.addEventListener('resize', size);
    var t = 0, running = true;
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(tick);
    });
    function tick() {
      if (!running) return;
      t += 0.016;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < spores.length; i++) {
        var s = spores[i];
        s.y -= s.vy;
        s.x += Math.sin(t * s.sway + s.phase) * 0.25;
        if (s.y < -10) spores[i] = s = spawn(false);
        var a = 0.35 + 0.35 * Math.sin(t * 1.6 + s.phase);
        var c = s.warm ? '255,206,140' : '159,220,255';
        var g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5);
        g.addColorStop(0, 'rgba(' + c + ',' + a + ')');
        g.addColorStop(1, 'rgba(' + c + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 5, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Soul vessel (scroll progress, back to top) ---------- */
  var vessel = el(
    '<button class="hk-vessel" type="button" aria-label="Back to top">' +
      '<svg viewBox="0 0 60 60" aria-hidden="true">' +
        '<defs><clipPath id="hk-orb"><circle cx="30" cy="33" r="21"/></clipPath>' +
        '<radialGradient id="hk-liq" cx=".4" cy=".35"><stop offset="0" stop-color="#E6F6FF"/><stop offset="1" stop-color="#7CC7F2"/></radialGradient></defs>' +
        '<circle cx="30" cy="33" r="21" fill="#05080D"/>' +
        '<g clip-path="url(#hk-orb)"><g class="liquid" transform="translate(0 54)">' +
          '<path class="wave" fill="url(#hk-liq)" d="M0 0q10-4 20 0t20 0 20 0 20 0 20 0V60H0Z"/>' +
        '</g></g>' +
        '<circle cx="30" cy="33" r="21" fill="none" stroke="#ECE8DD" stroke-width="2"/>' +
        '<circle cx="30" cy="33" r="24.5" fill="none" stroke="rgba(236,232,221,.3)" stroke-width="1"/>' +
        '<path d="M22 10c3 2 5 2 8 0 3 2 5 2 8 0" fill="none" stroke="#ECE8DD" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M30 4l3 4-3 4-3-4z" fill="#9FDCFF"/>' +
      '</svg>' +
    '</button>'
  );
  document.body.appendChild(vessel);
  var liquid = vessel.querySelector('.liquid');
  vessel.addEventListener('click', function () {
    if (window.__hvLenis && window.__hvLenis.scrollTo) window.__hvLenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- Lantern beetle ---------- */
  var critter = el(
    '<button class="hk-critter" type="button" aria-label="Say hello to the lantern beetle" aria-expanded="false" aria-controls="hk-bubble">' +
      '<svg viewBox="0 0 100 92" aria-hidden="true">' +
        '<g class="body">' +
          '<path d="M24 82l-6 8M34 86l-3 6M58 86l3 6M68 82l6 8" stroke="#ECE8DD" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M36 40C30 30 26 22 30 14" fill="none" stroke="#ECE8DD" stroke-width="1.8" stroke-linecap="round"/>' +
          '<circle cx="30" cy="13" r="2.4" fill="#9FDCFF"/>' +
          '<path d="M56 40C62 30 66 26 70 28" fill="none" stroke="#ECE8DD" stroke-width="1.8" stroke-linecap="round"/>' +
          '<path d="M14 72C14 50 28 38 46 38S78 50 78 72C78 82 66 86 46 86S14 82 14 72Z" fill="#121825" stroke="#ECE8DD" stroke-width="2"/>' +
          '<path d="M46 40V86" stroke="rgba(236,232,221,.35)" stroke-width="1.4"/>' +
          '<path d="M22 58c6-6 14-9 24-9s18 3 24 9" fill="none" stroke="rgba(236,232,221,.35)" stroke-width="1.2"/>' +
          '<circle cx="22" cy="74" r="2" fill="#9FDCFF"/><circle cx="70" cy="74" r="2" fill="#9FDCFF"/>' +
          '<g class="eye"><circle cx="37" cy="66" r="6.5" fill="#9FDCFF"/><circle cx="35" cy="64" r="2" fill="#fff"/></g>' +
          '<g class="eye"><circle cx="55" cy="66" r="6.5" fill="#9FDCFF"/><circle cx="53" cy="64" r="2" fill="#fff"/></g>' +
          '<g class="lantern">' +
            '<path d="M70 28v6" stroke="#ECE8DD" stroke-width="1.4"/>' +
            '<circle class="glow" cx="70" cy="42" r="14" fill="#FFC46B" opacity=".25"/>' +
            '<rect x="64" y="34" width="12" height="15" rx="4" fill="#FFC46B" stroke="#ECE8DD" stroke-width="1.4"/>' +
            '<path d="M64 38h12M64 45h12" stroke="#8A5A1E" stroke-width="1"/>' +
          '</g>' +
        '</g>' +
      '</svg>' +
    '</button>'
  );
  var bubble = el(
    '<div class="hk-bubble" id="hk-bubble" role="status">' +
      '<span data-line>Lost in the dark? The one who lives here builds AI systems, trading engines and websites.</span><br>' +
      '<a href="#contact">Get in touch</a>' +
    '</div>'
  );
  document.body.appendChild(bubble);
  document.body.appendChild(critter);

  var lines = [
    'Lost in the dark? The one who lives here builds AI systems, trading engines and websites.',
    'Looking for an engineer who ships? You found one.',
    'Every corner of this cave was built by hand, just like his projects.',
    'I only carry a lantern. Harshvardhan builds the whole kingdom.'
  ];
  var lineIdx = 0, hideTimer, typeTimer;
  function typeLine(text) {
    var span = bubble.querySelector('[data-line]');
    clearInterval(typeTimer);
    bubble.setAttribute('aria-label', text);
    if (reduce) { span.textContent = text; return; }
    var i = 0; span.textContent = '';
    typeTimer = setInterval(function () {
      i += 1; span.textContent = text.slice(0, i);
      if (i % 3 === 0) sfx('tick');
      if (i >= text.length) clearInterval(typeTimer);
    }, 28);
  }
  function showBubble(open) {
    bubble.classList.toggle('is-on', open);
    critter.setAttribute('aria-expanded', String(open));
    clearTimeout(hideTimer);
    if (open) hideTimer = setTimeout(function () { showBubble(false); }, 7000);
  }
  critter.addEventListener('click', function () {
    var open = !bubble.classList.contains('is-on');
    if (open) {
      typeLine(lines[lineIdx % lines.length]);
      lineIdx++;
      chime(1.2);
    }
    showBubble(open);
  });
  bubble.querySelector('a').addEventListener('click', function () { showBubble(false); });

  /* show vessel + critter after leaving the top, hide critter over the contact section */
  var contact = document.querySelector('#contact');
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    liquid.setAttribute('transform', 'translate(0 ' + (54 - p * 44).toFixed(1) + ')');
    var past = window.scrollY > window.innerHeight * 0.4;
    var fb = document.querySelector('.footer__bottom');
    var atBottom = fb && fb.getBoundingClientRect().top < window.innerHeight - 40;
    vessel.classList.toggle('is-on', past && !atBottom);
    var nearContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.6;
    critter.classList.toggle('is-on', past && !nearContact);
    if (!critter.classList.contains('is-on')) showBubble(false);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  // greet once, a little after the visitor starts exploring
  var greeted = false;
  window.addEventListener('scroll', function () {
    if (greeted || window.scrollY < window.innerHeight * 1.2) return;
    greeted = true;
    setTimeout(function () {
      if (critter.classList.contains('is-on')) {
        typeLine(lines[0]);
        lineIdx = 1;
        showBubble(true);
      }
    }, 800);
  }, { passive: true });


  /* ---------- Ambient sound (generated, off until clicked) ---------- */
  var ac = null, master = null, chimeTimer = null, soundOn = false;
  function setupAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0;
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
    lp.connect(master); master.connect(ac.destination);
    [[55, 'sine', .5], [82.41, 'sine', .32], [110.3, 'triangle', .12], [164.8, 'sine', .06]].forEach(function (d) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = d[1]; o.frequency.value = d[0]; g.gain.value = d[2];
      o.connect(g); g.connect(lp); o.start();
    });
    var lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.value = 0.07; lg.gain.value = 220;
    lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    // echo for chimes
    var delay = ac.createDelay(); delay.delayTime.value = 0.42;
    var fb = ac.createGain(); fb.gain.value = 0.38;
    delay.connect(fb); fb.connect(delay); delay.connect(master);
    master._echo = delay;
    return true;
  }
  function chime(level) {
    if (!soundOn || !ac) return;
    var notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    var f = notes[Math.floor(Math.random() * notes.length)];
    var o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime;
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.05 * (level || 1), now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
    o.connect(g); g.connect(master); g.connect(master._echo);
    o.start(now); o.stop(now + 2.8);
  }
  function loopChimes() {
    chime(.7);
    chimeTimer = setTimeout(loopChimes, 3500 + Math.random() * 5000);
  }
  var soundBtn = el(
    '<button class="hk-sound" type="button" aria-pressed="false" aria-label="Play ambient sound">' +
      '<svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>' +
      '<svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>' +
    '</button>'
  );
  var navAnchor = document.querySelector('.theme-btn') || document.querySelector('.nav__cta');
  if (navAnchor) navAnchor.parentNode.insertBefore(soundBtn, navAnchor);
  soundBtn.addEventListener('click', function () {
    if (!ac && !setupAudio()) return;
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.setAttribute('aria-label', soundOn ? 'Mute ambient sound' : 'Play ambient sound');
    var now = ac.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    if (soundOn) {
      ac.resume();
      master.gain.linearRampToValueAtTime(0.09, now + 2.5);
      clearTimeout(chimeTimer); chimeTimer = setTimeout(loopChimes, 1200);
    } else {
      master.gain.linearRampToValueAtTime(0, now + 0.8);
      clearTimeout(chimeTimer);
    }
  });

  /* ==========================================================
     Game layer: area titles, map, explored gems, relics,
     achievements and sound effects.
     ========================================================== */
  function sfx(type) {
    if (!soundOn || !ac) return;
    var now = ac.currentTime;
    function tone(f, t0, dur, vol, wave) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = wave || 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, now + t0);
      g.gain.linearRampToValueAtTime(vol, now + t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + t0 + dur);
      o.connect(g); g.connect(master); g.connect(master._echo);
      o.start(now + t0); o.stop(now + t0 + dur + 0.05);
    }
    if (type === 'tick') tone(1800 + Math.random() * 400, 0, 0.05, 0.008, 'sine');
    if (type === 'reveal') { tone(220, 0, 2.2, 0.05, 'sine'); tone(330, 0.15, 2, 0.035, 'sine'); tone(659.25, 0.5, 2.4, 0.04); }
    if (type === 'collect') { tone(880, 0, 0.6, 0.05); tone(1318.5, 0.09, 0.9, 0.05); tone(1760, 0.18, 1.2, 0.03); }
    if (type === 'achieve') { tone(523.25, 0, 1.2, 0.05); tone(659.25, 0.12, 1.2, 0.05); tone(783.99, 0.24, 1.6, 0.05); tone(1046.5, 0.36, 2.2, 0.04); }
    if (type === 'map') {
      var len = 0.5, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      var n = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
      n.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(400, now); bp.frequency.exponentialRampToValueAtTime(2400, now + len);
      g.gain.value = 0.05; n.connect(bp); bp.connect(g); g.connect(master); n.start(now);
    }
  }

  function store(kind) { return kind === 'local' ? window.localStorage : window.sessionStorage; }
  function load(kind, key) { try { return JSON.parse(store(kind).getItem(key)) || []; } catch (e) { return []; } }
  function save(kind, key, v) { try { store(kind).setItem(key, JSON.stringify(v)); } catch (e) {} }

  /* ---------- Areas ---------- */
  var AREAS = [
    { id: 'gate',    sel: '#top',        name: 'The Gate',              sub: 'Home',                 x: 110, y: 110 },
    { id: 'hall',    sel: '.statement',  name: 'Hall of First Glances', sub: 'What I care about',    x: 345, y: 78 },
    { id: 'path',    sel: '#experience', name: 'The Long Road',         sub: 'Experience',           x: 585, y: 150 },
    { id: 'forge',   sel: '#projects',   name: 'The Forge',             sub: 'Projects',             x: 835, y: 95 },
    { id: 'gallery', sel: '#work',       name: 'Gallery of Deeds',      sub: "Websites I've built",  x: 870, y: 285 },
    { id: 'dream',   sel: '#concepts',   name: 'The Dreaming Wing',     sub: 'Concept websites',     x: 760, y: 450 },
    { id: 'rest',    sel: '#about',      name: "The Maker's Rest",      sub: 'About me',             x: 520, y: 400 },
    { id: 'archive', sel: '#faq',        name: 'Archive of Questions',  sub: 'Freelance questions',  x: 290, y: 330 },
    { id: 'post',    sel: '#contact',    name: 'The Lantern Post',      sub: 'Get in touch',         x: 165, y: 520 }
  ].filter(function (a) { a.el = document.querySelector(a.sel); return !!a.el; });

  var visited = load('session', 'hk-visited');
  var ready = false;   // no title cards until the loader has finished
  setTimeout(function () { ready = true; }, document.documentElement.classList.contains('seen') ? 600 : 3600);

  // area title card
  var card = el(
    '<div class="hk-area" aria-hidden="true">' +
      '<span class="hk-area__orn hk-area__orn--top"></span>' +
      '<p class="hk-area__name"></p>' +
      '<span class="hk-area__orn"></span>' +
      '<p class="hk-area__sub"></p>' +
    '</div>'
  );
  document.body.appendChild(card);
  var cardTimer;
  function showCard(a) {
    card.querySelector('.hk-area__name').textContent = a.name;
    card.querySelector('.hk-area__sub').textContent = a.sub;
    card.classList.remove('is-on'); void card.offsetWidth; card.classList.add('is-on');
    clearTimeout(cardTimer);
    cardTimer = setTimeout(function () { card.classList.remove('is-on'); }, 2600);
    sfx('reveal');
  }

  function currentArea() {
    var cur = AREAS[0], line = window.innerHeight * 0.45;
    AREAS.forEach(function (a) { if (a.el.getBoundingClientRect().top <= line) cur = a; });
    return cur;
  }

  function discover(a, quiet) {
    if (visited.indexOf(a.id) !== -1) return;
    visited.push(a.id); save('session', 'hk-visited', visited);
    renderGems();
    if (!quiet && !mapOpen) showCard(a);
    if (visited.length === AREAS.length) achieve('explorer');
  }

  /* ---------- HUD: explored gems + relic count ---------- */
  var hud = el(
    '<div class="hk-hud" aria-label="Exploration progress">' +
      '<div class="hk-hud__gems"></div>' +
      '<div class="hk-hud__row"><span class="hk-hud__relics" title="Hidden relics found"></span>' +
      '<button class="hk-hud__map" type="button" aria-label="Open the map">Map <kbd>M</kbd></button></div>' +
    '</div>'
  );
  document.body.appendChild(hud);
  var gemsBox = hud.querySelector('.hk-hud__gems');
  AREAS.forEach(function (a) {
    var g = document.createElement('i'); g.className = 'hk-gem'; g.dataset.id = a.id; g.title = a.name;
    gemsBox.appendChild(g);
  });
  function renderGems() {
    gemsBox.querySelectorAll('.hk-gem').forEach(function (g) {
      g.classList.toggle('is-lit', visited.indexOf(g.dataset.id) !== -1);
    });
    gemsBox.setAttribute('aria-label', visited.length + ' of ' + AREAS.length + ' areas discovered');
  }

  /* ---------- Relics ---------- */
  var RELICS = [
    { id: 'r1', sel: '.statement', style: 'right:6%;top:14%' },
    { id: 'r2', sel: '#projects',   style: 'left:2%;bottom:6%' },
    { id: 'r3', sel: '#concepts',  style: 'right:5%;top:10%' },
    { id: 'r4', sel: '#faq',       style: 'left:4%;bottom:10%' },
    { id: 'r5', sel: '.footer',    style: 'right:4%;top:18%' }
  ];
  var found = load('local', 'hk-relics');
  function renderRelics() {
    hud.querySelector('.hk-hud__relics').innerHTML =
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l5 7-5 11-5-11z"/></svg>' + found.length + ' / ' + RELICS.length;
  }
  RELICS.forEach(function (r) {
    var host = document.querySelector(r.sel);
    if (!host || found.indexOf(r.id) !== -1) return;
    host.classList.add('hk-has-relic');
    var b = el(
      '<button class="hk-relic" type="button" aria-label="A hidden relic. Collect it" style="' + r.style + '">' +
        '<svg viewBox="0 0 24 32" aria-hidden="true"><path class="shard" d="M12 1l8 11-8 19-8-19z"/><path d="M12 1v30M4 12h16" class="facet"/></svg>' +
      '</button>'
    );
    b.addEventListener('click', function () {
      if (found.indexOf(r.id) !== -1) return;
      found.push(r.id); save('local', 'hk-relics', found);
      b.classList.add('is-taken'); b.disabled = true;
      sfx('collect');
      renderRelics();
      hud.classList.add('is-pulse'); setTimeout(function () { hud.classList.remove('is-pulse'); }, 900);
      toast('Relic found', found.length + ' of ' + RELICS.length + ' hidden relics collected.', 'relic');
      if (found.length === RELICS.length) setTimeout(function () { achieve('seeker'); }, 1400);
      setTimeout(function () { b.remove(); }, 900);
    });
    host.appendChild(b);
  });

  /* ---------- Achievements / toasts ---------- */
  var ACH = {
    explorer:  { title: 'Explorer', text: 'You discovered every area of this site.' },
    seeker:    { title: 'Seeker', text: 'All five relics found. Curious minds make the best teammates.' },
    messenger: { title: 'Messenger', text: 'Your message is on its way. I usually reply within a day.' }
  };
  var earned = load('local', 'hk-ach');
  function achieve(id) {
    if (earned.indexOf(id) !== -1) return;
    earned.push(id); save('local', 'hk-ach', earned);
    setTimeout(function () { sfx('achieve'); }, 150);
    toast('Achievement: ' + ACH[id].title, ACH[id].text, 'ach');
  }
  var toastBox = el('<div class="hk-toasts" role="status" aria-live="polite"></div>');
  document.body.appendChild(toastBox);
  function toast(title, text, kind) {
    var t = el(
      '<div class="hk-toast hk-toast--' + kind + '">' +
        '<svg class="hk-toast__icon" viewBox="0 0 24 24" aria-hidden="true">' +
          (kind === 'ach'
            ? '<circle cx="12" cy="12" r="9"/><path d="M12 6l1.8 4 4.2.4-3.2 2.8 1 4.2L12 15.2 8.2 17.4l1-4.2L6 10.4l4.2-.4z"/>'
            : '<path d="M12 2l7 9-7 11-7-11z"/>') +
        '</svg>' +
        '<div><p class="hk-toast__title"></p><p class="hk-toast__text"></p></div>' +
      '</div>'
    );
    t.querySelector('.hk-toast__title').textContent = title;
    t.querySelector('.hk-toast__text').textContent = text;
    toastBox.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-on'); });
    setTimeout(function () { t.classList.remove('is-on'); setTimeout(function () { t.remove(); }, 500); }, kind === 'ach' ? 6000 : 3200);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-send], a[href^="mailto:"], a[href^="tel:"], a[href*="whatsapp"]');
    if (t) achieve('messenger');
  });

  /* ---------- Map ---------- */
  var mapOpen = false, lastFocus = null;
  var tunnels = '';
  for (var ti = 1; ti < AREAS.length; ti++) {
    var p = AREAS[ti - 1], q = AREAS[ti];
    var cx = (p.x + q.x) / 2 + (ti % 2 ? 30 : -30), cy = (p.y + q.y) / 2 + (ti % 2 ? -40 : 40);
    var d = 'M' + p.x + ' ' + p.y + 'Q' + cx + ' ' + cy + ' ' + q.x + ' ' + q.y;
    tunnels += '<path class="tunnel" d="' + d + '"/><path class="tunnel-edge" d="' + d + '"/>';
  }
  var rooms = '';
  AREAS.forEach(function (a, i) {
    var w = Math.max(150, a.name.length * 10.5 + 34), h = 64 + (i % 2) * 10;
    rooms +=
      '<g class="room" data-id="' + a.id + '" tabindex="0" role="button" aria-label="Travel to ' + a.name + ' (' + a.sub + ')">' +
        '<path class="room__shape" d="M' + (a.x - w / 2) + ' ' + a.y + 'C' + (a.x - w / 2) + ' ' + (a.y - h / 2 - 6) + ' ' + (a.x - w / 4) + ' ' + (a.y - h / 2) + ' ' + a.x + ' ' + (a.y - h / 2) +
          'S' + (a.x + w / 2) + ' ' + (a.y - h / 2 + 8) + ' ' + (a.x + w / 2) + ' ' + a.y +
          'S' + (a.x + w / 4) + ' ' + (a.y + h / 2) + ' ' + a.x + ' ' + (a.y + h / 2) +
          'S' + (a.x - w / 2) + ' ' + (a.y + h / 2 - 4) + ' ' + (a.x - w / 2) + ' ' + a.y + 'Z"/>' +
        '<text class="room__name" x="' + a.x + '" y="' + (a.y - 2) + '">' + a.name + '</text>' +
        '<text class="room__sub" x="' + a.x + '" y="' + (a.y + 18) + '">' + a.sub + '</text>' +
      '</g>';
  });
  var mapEl = el(
    '<div class="hk-map" role="dialog" aria-modal="true" aria-label="Map of this site" hidden>' +
      '<div class="hk-map__panel">' +
        '<div class="hk-map__head"><h2>Map</h2><button class="hk-map__close" type="button" aria-label="Close the map">&times;</button></div>' +
        '<svg class="hk-map__svg" viewBox="0 0 1000 600">' +
          '<defs><filter id="hk-rough"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter></defs>' +
          '<g filter="url(#hk-rough)">' + tunnels + '</g>' + rooms +
          '<g class="hk-map__you" aria-hidden="true"><circle r="13" class="halo"/><path d="M-9 6C-9-4-4-8 0-8S9-4 9 6Z" class="shell"/><circle cx="-3.5" cy="1" r="2.2" class="eye"/><circle cx="3.5" cy="1" r="2.2" class="eye"/><text y="-20">You are here</text></g>' +
        '</svg>' +
        '<p class="hk-map__hint">Click a room to travel there. Dim rooms are still unexplored. Press <kbd>M</kbd> or <kbd>Esc</kbd> to close.</p>' +
      '</div>' +
    '</div>'
  );
  document.body.appendChild(mapEl);
  var fade = el('<div class="hk-fade" aria-hidden="true"></div>');
  document.body.appendChild(fade);

  function openMap() {
    if (mapOpen) return;
    mapOpen = true; lastFocus = document.activeElement;
    var cur = currentArea();
    mapEl.querySelectorAll('.room').forEach(function (r) {
      r.classList.toggle('is-known', visited.indexOf(r.dataset.id) !== -1);
      r.classList.toggle('is-here', r.dataset.id === cur.id);
    });
    mapEl.querySelector('.hk-map__you').setAttribute('transform', 'translate(' + cur.x + ' ' + (cur.y - 52) + ')');
    mapEl.hidden = false;
    requestAnimationFrame(function () { mapEl.classList.add('is-on'); });
    if (window.__hvLenis) window.__hvLenis.stop();
    sfx('map');
    mapEl.querySelector('.room.is-here').focus({ preventScroll: true });
  }
  function closeMap(restore) {
    if (!mapOpen) return;
    mapOpen = false;
    mapEl.classList.remove('is-on');
    setTimeout(function () { if (!mapOpen) mapEl.hidden = true; }, 350);
    if (window.__hvLenis) window.__hvLenis.start();
    if (restore !== false && lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function travel(id) {
    var a = AREAS.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    closeMap(false);
    fade.classList.add('is-on');
    setTimeout(function () {
      var y = a.el.getBoundingClientRect().top + window.scrollY - (a.id === 'gate' ? 0 : 70);
      if (window.__hvLenis) window.__hvLenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
      setTimeout(function () { fade.classList.remove('is-on'); }, 120);
    }, reduce ? 0 : 380);
  }
  mapEl.addEventListener('click', function (e) {
    if (e.target === mapEl || e.target.closest('.hk-map__close')) return closeMap();
    var r = e.target.closest('.room'); if (r) travel(r.dataset.id);
  });
  mapEl.addEventListener('keydown', function (e) {
    var r = e.target.closest && e.target.closest('.room');
    if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); travel(r.dataset.id); }
    if (e.key === 'Tab') {               // keep focus inside the map
      var f = Array.prototype.slice.call(mapEl.querySelectorAll('.hk-map__close, .room'));
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', function (e) {
    var typing = e.target.closest && e.target.closest('input, textarea, [contenteditable]');
    if (e.key === 'Escape' && mapOpen) return closeMap();
    if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'm' || e.key === 'M')) {
      mapOpen ? closeMap() : openMap();
    }
  });
  hud.querySelector('.hk-hud__map').addEventListener('click', openMap);
  var mapBtn = el(
    '<button class="hk-sound hk-mapbtn" type="button" aria-label="Open the map (M)">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>' +
    '</button>'
  );
  soundBtn.parentNode.insertBefore(mapBtn, soundBtn);
  mapBtn.addEventListener('click', openMap);

  /* ---------- wire up ---------- */
  renderGems(); renderRelics();
  function onGameScroll() {
    hud.classList.toggle('is-on', vessel.classList.contains('is-on'));
    if (!ready) return;
    var a = currentArea();
    if (a.id === 'gate') return discover(a, true);
    discover(a);
  }
  window.addEventListener('scroll', onGameScroll, { passive: true });
  setTimeout(function () { discover(AREAS[0], true); onGameScroll(); }, 3700);
})();
