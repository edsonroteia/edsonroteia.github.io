/* Something quietly alive in the corner of the page.
 * Modes: wave · spectro · dots · sync · cube · off. All live in the empty margin to the
 * right of the text column, never under it, and react a little to the pointer.
 * Colours come from the page's CSS variables, so light and dark both work. */
window.Ambient = function (opts) {
  const MODES = ['wave', 'spectro', 'dots', 'sync', 'cube', 'off'];
  const LABEL = { wave: 'Wave', spectro: 'Spectrogram', dots: 'Dots', sync: 'Sync', cube: 'Cube', off: 'Off' };
  const col = opts.col, root = document.documentElement, body = document.body;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const cv = document.createElement('canvas');
  cv.className = 'ambient';
  cv.setAttribute('aria-hidden', 'true');
  body.appendChild(cv);
  const g = cv.getContext('2d');

  let mode = new URLSearchParams(location.search).get('ambient');
  if (!MODES.includes(mode)) { try { mode = localStorage.getItem('nl-ambient'); } catch (e) {} }
  if (!MODES.includes(mode)) mode = opts.default || 'sync';

  // colours
  let ink, mute, blue, hair;
  const readColours = () => {
    const cs = getComputedStyle(root);
    ink = cs.getPropertyValue('--ink').trim(); mute = cs.getPropertyValue('--mute').trim();
    blue = cs.getPropertyValue('--blue').trim(); hair = cs.getPropertyValue('--line').trim() || cs.getPropertyValue('--hair').trim();
  };
  new MutationObserver(() => { readColours(); if (still.matches) frame(performance.now()); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // geometry: the free margin to the right of the column, bottom aligned
  let W = 0, H = 0, R = { x: 0, y: 0, w: 0, h: 0 }, dpr = 1, show = true;
  const layout = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const margin = W - (col.offsetLeft + col.offsetWidth);
    const w = Math.min(620, margin - 132), h = Math.min(300, H * 0.36);
    show = w >= 240 && W >= 900;
    R = { w, h, x: W - w - Math.max(36, (margin - 132 - w) / 2 + 36), y: H - h - 40 };
    if (mode === 'dots') buildDots();
  };

  // pointer energy: moving the mouse "makes sound"
  let px = -9999, py = -9999, lx = 0, ly = 0, energy = 0;
  addEventListener('pointermove', (e) => {
    const v = Math.hypot(e.clientX - lx, e.clientY - ly);
    lx = e.clientX; ly = e.clientY; px = e.clientX; py = e.clientY;
    energy = Math.min(1, energy + v * 0.0025);
  }, { passive: true });
  const near = () => {
    const dx = Math.max(R.x - px, 0, px - (R.x + R.w)), dy = Math.max(R.y - py, 0, py - (R.y + R.h));
    return Math.max(0, 1 - Math.hypot(dx, dy) / 420);
  };
  // soft edges so nothing ends on a hard line
  const fade = (x, y) => {
    const u = (x - R.x) / R.w, v = (y - R.y) / R.h;
    const e = Math.min(u, 1 - u) * 5, f = Math.min(v, 1 - v) * 5;
    return Math.max(0, Math.min(1, e, f + 0.6));
  };
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ── wave: three sound lines, the middle one blue; the pointer makes them louder ── */
  const wave = (t) => {
    const k0 = 0.35 + energy * 0.9 + near() * 0.25;
    for (let k = 0; k < 3; k++) {
      const y0 = R.y + R.h * (0.3 + k * 0.2);
      g.beginPath();
      for (let x = 0; x <= R.w; x += 3) {
        const u = x / R.w, env = Math.pow(Math.sin(Math.PI * u), 1.6);
        const a = R.h * 0.11 * k0 * env * (k === 1 ? 1.25 : 0.8);
        const y = y0 + a * (0.62 * Math.sin(u * 9 * Math.PI + t * (1.1 + k * 0.3) + k) + 0.28 * Math.sin(u * 23 * Math.PI - t * 2.1 + k * 2) + 0.1 * Math.sin(u * 51 * Math.PI + t * 3.7));
        x ? g.lineTo(R.x + x, y) : g.moveTo(R.x + x, y);
      }
      g.strokeStyle = k === 1 ? blue : mute;
      g.globalAlpha = k === 1 ? 0.9 : 0.45;
      g.lineWidth = k === 1 ? 1.6 : 1;
      g.stroke();
    }
    // a playhead riding the blue line
    const u = (t * 0.08) % 1, x = R.x + u * R.w, env = Math.pow(Math.sin(Math.PI * u), 1.6);
    const y = R.y + R.h * 0.5 + R.h * 0.11 * k0 * env * 1.25 * (0.62 * Math.sin(u * 9 * Math.PI + t * 1.4 + 1) + 0.28 * Math.sin(u * 23 * Math.PI - t * 2.1 + 2) + 0.1 * Math.sin(u * 51 * Math.PI + t * 3.7));
    g.globalAlpha = env; g.fillStyle = blue;
    g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
    g.globalAlpha = 1;
  };

  /* ── spectrogram: cells scroll left; three formants drift; the pointer adds a burst ── */
  const cell = 12, colT = 0.09;
  let cols = [], lastCol = 0;
  const newCol = (t) => {
    const rows = Math.max(8, Math.min(20, Math.floor(R.h / cell)));
    const c = [];
    const syll = Math.pow(0.5 + 0.5 * Math.sin(t * 2.6), 2);
    for (let r = 0; r < rows; r++) {
      const f = r / rows;
      let v = 0;
      for (let i = 0; i < 3; i++) {
        const cI = 0.15 + i * 0.28 + 0.07 * Math.sin(t * (0.5 + i * 0.31) + i * 2);
        const a = (0.35 + 0.65 * syll) * (i === 0 ? 1 : 0.75) * (0.6 + 0.4 * Math.sin(t * (1.3 + i) + i));
        v += a * Math.exp(-Math.pow(f - cI, 2) / 0.006);
      }
      v += hash(r * 13.1 + t * 50) * 0.12 + energy * 0.9 * Math.exp(-f * 2.2) * hash(r + t);
      c.push(Math.min(1, v));
    }
    return c;
  };
  const spectro = (t) => {
    const n = Math.floor(R.w / cell) + 2;
    if (lastCol > t || t - lastCol > 2) { lastCol = t; cols = []; }
    while (cols.length < n) cols.unshift(newCol(lastCol - cols.length * colT));
    while (t - lastCol > colT) { lastCol += colT; cols.push(newCol(lastCol)); }
    while (cols.length > n) cols.shift();
    const off = ((t - lastCol) / colT) * cell;
    cols.forEach((c, i) => {
      const x = R.x + R.w - (cols.length - i) * cell - off + cell;
      c.forEach((v, r) => {
        const y = R.y + R.h - (r + 1) * cell;
        const a = fade(x + cell / 2, y + cell / 2);
        if (a <= 0) return;
        if (v > 0.62) { g.fillStyle = blue; g.globalAlpha = a * (0.35 + v * 0.65); }
        else { g.fillStyle = mute; g.globalAlpha = a * (0.08 + v * 0.5); }
        g.beginPath(); g.roundRect(x, y, cell - 3, cell - 3, 2); g.fill();
      });
    });
    g.globalAlpha = 1;
  };

  /* ── dots: a field that gathers into the deck's circle, triangle and square ── */
  let dots = [];
  const outline = (s, cx, cy, Rr, x, y) => {
    if (s === 0) { const a = Math.atan2(y - cy, x - cx); return [cx + Rr * Math.cos(a), cy + Rr * Math.sin(a)]; }
    const P = s === 1
      ? [[cx, cy - Rr], [cx + Rr * 0.95, cy + Rr * 0.68], [cx - Rr * 0.95, cy + Rr * 0.68]]
      : [[cx - Rr * 0.82, cy - Rr * 0.82], [cx + Rr * 0.82, cy - Rr * 0.82], [cx + Rr * 0.82, cy + Rr * 0.82], [cx - Rr * 0.82, cy + Rr * 0.82]];
    let best = null, bd = 1e9;
    for (let i = 0; i < P.length; i++) {
      const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length];
      const dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      const qx = ax + u * dx, qy = ay + u * dy, d = (x - qx) ** 2 + (y - qy) ** 2;
      if (d < bd) { bd = d; best = [qx, qy]; }
    }
    return best;
  };
  const buildDots = () => {
    dots = [];
    const sp = 14, cx = R.x + R.w * 0.5, cy = R.y + R.h * 0.5, Rr = Math.min(R.w, R.h) * 0.34;
    for (let y = R.y + sp / 2; y < R.y + R.h; y += sp) for (let x = R.x + sp / 2; x < R.x + R.w; x += sp) {
      const shapes = [0, 1, 2].map((s) => {
        const [qx, qy] = outline(s, cx, cy, Rr, x, y), d = Math.hypot(qx - x, qy - y), w = Math.exp(-(d * d) / (2 * 11 * 11));
        return { dx: (qx - x) * w, dy: (qy - y) * w, w };
      });
      dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, shapes });
    }
  };
  const dotsDraw = (t) => {
    const period = 4.2, ph = t / period, s0 = Math.floor(ph) % 3, s1 = (s0 + 1) % 3;
    const m = Math.max(0, Math.min(1, ((ph % 1) - 0.72) / 0.28)), e = m * m * (3 - 2 * m);
    for (const d of dots) {
      const A = d.shapes[s0], B = d.shapes[s1];
      let tx = d.hx + A.dx + (B.dx - A.dx) * e, ty = d.hy + A.dy + (B.dy - A.dy) * e;
      const w = A.w + (B.w - A.w) * e;
      const ddx = d.x - px, ddy = d.y - py, dd = Math.hypot(ddx, ddy);
      if (dd < 90) { const f = (1 - dd / 90) * 26; tx += (ddx / (dd || 1)) * f; ty += (ddy / (dd || 1)) * f; }
      d.vx = (d.vx + (tx - d.x) * 0.09) * 0.8; d.vy = (d.vy + (ty - d.y) * 0.09) * 0.8;
      d.x += d.vx; d.y += d.vy;
      const a = fade(d.hx, d.hy);
      if (a <= 0) continue;
      g.globalAlpha = a * (0.28 + w * 0.72);
      g.fillStyle = w > 0.45 ? blue : mute;
      g.beginPath(); g.arc(d.x, d.y, 1.15 + w * 1.1, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  };

  /* ── sync: a film strip and a waveform roll by together; when a frame's event and its
   *    sound burst cross the playhead, both light up and are joined ── */
  const glyph = (k, x, y, r) => {
    g.beginPath();
    if (k === 0) g.arc(x, y, r, 0, 7);
    else if (k === 1) { g.moveTo(x, y - r); g.lineTo(x + r * 1.05, y + r * 0.8); g.lineTo(x - r * 1.05, y + r * 0.8); g.closePath(); }
    else g.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
    g.fill();
  };
  const sync = (t) => {
    const fw = 40, fh = 30, gap = 8, step = fw + gap, speed = 26 + energy * 60;
    syncScroll += speed * Math.min(0.05, t - syncLast); syncLast = t;
    const playX = R.x + R.w * 0.62, fy = R.y + R.h * 0.3, wy = R.y + R.h * 0.66;
    const i0 = Math.floor((syncScroll - 60) / step), i1 = i0 + Math.ceil(R.w / step) + 3;
    // playhead
    g.strokeStyle = blue; g.globalAlpha = 0.5; g.lineWidth = 1; g.setLineDash([3, 4]);
    g.beginPath(); g.moveTo(playX, fy - 16); g.lineTo(playX, wy + 34); g.stroke(); g.setLineDash([]);
    // sprocket rails
    for (let i = i0; i <= i1; i++) {
      const x = R.x + i * step - syncScroll + R.w * 0.2;
      const a = fade(x + fw / 2, R.y + R.h / 2);
      if (a <= 0) continue;
      const ev = hash(i) < 0.42, kind = Math.floor(hash(i + 7) * 3);
      const hit = ev && Math.abs(x + fw / 2 - playX) < step / 2;
      const glow = hit ? 1 - Math.abs(x + fw / 2 - playX) / (step / 2) : 0;
      // frame
      g.globalAlpha = a * (hit ? 1 : 0.55);
      g.strokeStyle = hit ? blue : mute; g.lineWidth = hit ? 1.5 : 1;
      g.beginPath(); g.roundRect(x, fy, fw, fh, 3); g.stroke();
      g.fillStyle = mute; g.globalAlpha = a * 0.35;
      for (let s = 0; s < 4; s++) { g.fillRect(x + 4 + s * 10, fy - 7, 5, 3); g.fillRect(x + 4 + s * 10, fy + fh + 4, 5, 3); }
      if (ev) { g.globalAlpha = a * (hit ? 1 : 0.6); g.fillStyle = hit ? blue : ink; glyph(kind, x + fw / 2, fy + fh / 2, 6.5); }
      // the sound under this frame: bars, with a burst where the event is
      for (let b = 0; b < step; b += 4) {
        const bx = x + b, u = (b - fw / 2) / 13;
        const burst = ev ? Math.exp(-u * u) * (0.75 + 0.25 * Math.sin(t * 9 + i)) : 0;
        const amp = 3 + hash(i * 31 + b) * 5 * (0.6 + 0.4 * Math.sin(t * 3 + b)) + burst * 26 + energy * 6;
        const ab = fade(bx, wy);
        if (ab <= 0) continue;
        const lit = hit && burst > 0.25;
        g.globalAlpha = ab * (lit ? 0.95 : 0.4 + burst * 0.4);
        g.fillStyle = lit ? blue : mute;
        g.fillRect(bx, wy - amp / 2, 2, amp);
      }
      // joined: a dashed tie from frame to sound while they line up
      if (hit && glow > 0.15) {
        g.globalAlpha = a * glow; g.strokeStyle = blue; g.setLineDash([2, 3]); g.lineWidth = 1;
        g.beginPath(); g.moveTo(x + fw / 2, fy + fh + 10); g.lineTo(x + fw / 2, wy - 20); g.stroke(); g.setLineDash([]);
      }
    }
    g.globalAlpha = 1;
  };
  let syncScroll = 0, syncLast = 0;

  const DRAW = { wave, spectro, dots: dotsDraw, sync };
  const frame = (now) => {
    const t = still.matches ? 6.2 : now / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (show && DRAW[mode]) DRAW[mode](t);
    energy *= 0.965;
  };
  const loop = (now) => {
    if (!document.hidden && !body.classList.contains('focus')) frame(now);
    if (!still.matches) requestAnimationFrame(loop);
  };

  const set = (m, save) => {
    mode = m;
    body.dataset.ambient = m;
    cols = []; lastCol = performance.now() / 1000;
    layout();
    frame(performance.now());
    picker?.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
    if (save) try { localStorage.setItem('nl-ambient', m); } catch (e) {}
  };

  // a small switcher for choosing between them (temporary; remove once one is picked)
  let picker = null;
  if (opts.picker !== false) {
    picker = document.createElement('div');
    picker.className = 'amb-pick';
    picker.innerHTML = `<span>Background</span>${MODES.map((m) => `<button type="button" data-m="${m}">${LABEL[m]}</button>`).join('')}`;
    body.appendChild(picker);
    picker.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) set(b.dataset.m, true); });
  }

  readColours();
  // resizing a canvas clears it; with reduced motion nothing else would repaint it
  addEventListener('resize', () => { layout(); if (still.matches) frame(performance.now()); });
  set(mode);
  requestAnimationFrame(loop);
};
