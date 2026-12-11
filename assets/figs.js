/* Method figures, in the deck's diagram language.
 * Each figure keeps the organisation of the paper's own method figure (same blocks, same flow),
 * drawn the way the research deck draws diagrams: flat cards, an ink outline for the main
 * module, blue-soft for audio and for the paper's contribution, a solid ink box for the final
 * output, thin gray arrows routed at right angles that stop just short of the edge they reach.
 * One viewBox width (560) for every figure, so type sizes match from paper to paper.
 * Colours are CSS variables (--f-*), so the figures follow the light and dark themes. */
window.FIGS = (() => {
  const IMG = window.FIGS_IMG || 'images/figs/';
  const C = {
    ink: 'var(--ink)', text: 'var(--f-text)', mute: 'var(--mute)', line: 'var(--line)', card: 'var(--f-card)',
    fill: 'var(--f-fill)', blue: 'var(--blue)', soft: 'var(--f-soft)', arrow: 'var(--f-arrow)',
    gray: 'var(--f-gray)', gray2: 'var(--f-gray-2)', bg: 'var(--bg)',
  };
  const SZ = { label: 14, sub: 11.5, note: 12, caps: 10.5, mono: 10 };
  const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // build order: every g() is one step of the reveal
  let I = 0;
  const g = (s) => `<g class="f-el" style="--i:${I++}">${s}</g>`;
  const st = (o) => Object.entries(o).filter(([, v]) => v != null).map(([k, v]) => `${k}:${v}`).join(';');
  const r1 = (n) => Math.round(n * 10) / 10;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ── type ── */
  // Explicit baselines keep mixed text and nested tspans aligned in Safari and Chrome.
  const text = (x, y, s, o = {}) => {
    const size = o.size ?? SZ.label, lines = String(s).split('\n'), lh = size * 1.3, y0 = y - ((lines.length - 1) * lh) / 2;
    return `<text x="${x}" y="${r1(y0 + size * .34)}" text-anchor="${o.anchor ?? 'middle'}"${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''} style="${st({
      'font-size': size + 'px', 'font-weight': o.weight ?? 400, fill: o.fill ?? C.ink, 'letter-spacing': o.ls, 'font-family': o.mono ? MONO : null })}">${
      lines.map((l, k) => `<tspan x="${x}" dy="${k ? r1(lh) : 0}">${l}</tspan>`).join('')}</text>`;
  };
  const caps = (x, y, s, fill = C.mute, anchor = 'start') => text(x, y, s.toUpperCase(), { size: SZ.caps, weight: 600, ls: '.12em', fill, anchor });
  const note = (x, y, s, o = {}) => text(x, y, s, { size: SZ.note, fill: C.mute, anchor: 'start', ...o });
  // a line of mixed text: [text, kind] with kind '' | 'mono' | 'ink' | 'blue' | 'b'
  const rich = (x, y, parts, size = SZ.note) => `<text x="${x}" y="${r1(y + size * .34)}" style="font-size:${size}px;fill:${C.text}">${parts.map(([t, k = '']) =>
    k === 'mono' ? `<tspan style="font-family:${MONO};font-size:${SZ.mono}px;fill:${C.mute}">${t.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</tspan>`
    : k === 'blue' ? `<tspan style="fill:${C.blue};font-weight:600">${t}</tspan>`
    : k === 'ink' ? `<tspan style="fill:${C.ink};font-weight:600">${t}</tspan>`
    : k === 'b' ? `<tspan style="fill:${C.ink};font-weight:600">${t}</tspan>`
    : `<tspan>${t}</tspan>`).join('')}</text>`;
  const tw = (s, size = SZ.label, weight = 500) => s.length * size * (weight >= 600 ? 0.56 : 0.53);

  /* ── shapes ── */
  const TONE = {
    plain: { fill: C.card, stroke: C.line, sw: 1.1, tc: C.ink },
    ink: { fill: C.card, stroke: C.ink, sw: 1.6, tc: C.ink },
    blue: { fill: C.soft, stroke: C.blue, sw: 1.3, tc: C.blue },
    tagblue: { fill: C.card, stroke: C.blue, sw: 1.3, tc: C.blue },
    gray: { fill: C.fill, stroke: 'none', sw: 0, tc: C.ink },
    soft: { fill: C.soft, stroke: 'none', sw: 0, tc: C.blue },
    solid: { fill: C.ink, stroke: C.ink, sw: 1, tc: C.bg },
  };
  const rect = (x, y, w, h, tone = 'plain', o = {}) => {
    const t = TONE[tone];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 4}" style="${st({ fill: o.fill ?? t.fill, stroke: o.stroke ?? t.stroke, 'stroke-width': o.sw ?? t.sw, 'stroke-dasharray': o.dash })}"/>`;
  };
  // a box with a centred label (and an optional muted second line)
  const box = (x, y, w, h, label, tone = 'plain', o = {}) => {
    const t = TONE[tone], cx = x + w / 2, cy = y + h / 2, size = o.size ?? SZ.label;
    let s = rect(x, y, w, h, tone, o);
    if (o.sub) s += text(cx, cy - 7.5, label, { size, weight: o.weight ?? 600, fill: t.tc }) + text(cx, cy + 9.5, o.sub, { size: SZ.sub, fill: tone === 'solid' ? C.bg : C.mute });
    else if (label) s += text(cx, cy, label, { size, weight: o.weight ?? 600, fill: t.tc });
    return s;
  };
  // a tag: a label in an outlined box sized to its text (the deck's "teacher" chips)
  const tag = (x, y, label, tone = 'ink', size = 12.5, w = tw(label, size, 600) + 22) => {
    return { w, s: box(x, y, w, 22, label, tone, { size, rx: 3 }) };
  };

  // right-angle path with softened corners
  const route = (pts, r = 6) => {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1), rr = Math.min(r, l1 / 2, l2 / 2);
      d += ` L${r1(x1 - ((x1 - x0) / l1) * rr)} ${r1(y1 - ((y1 - y0) / l1) * rr)} Q${x1} ${y1} ${r1(x1 + ((x2 - x1) / l2) * rr)} ${r1(y1 + ((y2 - y1) / l2) * rr)}`;
    }
    const [x, y] = pts[pts.length - 1];
    return d + ` L${r1(x)} ${r1(y)}`;
  };
  // an arrow along pts; the head's tip sits exactly on the last point
  const arrow = (pts, o = {}) => {
    const c = o.c ?? C.arrow, n = pts.length, [xa, ya] = pts[n - 2], [xb, yb] = pts[n - 1];
    const a = Math.atan2(yb - ya, xb - xa), L = 7, W = 3.4, bx = xb - L * Math.cos(a), by = yb - L * Math.sin(a);
    const body = pts.slice(0, n - 1).concat([[bx, by]]);
    // Normalise only animated strokes. Dashed feedback paths use SVG units.
    const attrs = o.dash ? 'class="f-ard"' : 'class="f-ar" pathLength="1"';
    return `<path ${attrs} d="${route(body)}" style="${st({ fill: 'none', stroke: c, 'stroke-width': o.sw ?? 1.5, 'stroke-dasharray': o.dash, 'stroke-linejoin': 'round' })}"/>`
      + `<polygon class="f-hd" points="${r1(xb)},${r1(yb)} ${r1(bx + W * Math.sin(a))},${r1(by - W * Math.cos(a))} ${r1(bx - W * Math.sin(a))},${r1(by + W * Math.cos(a))}" style="fill:${c}"/>`;
  };
  const line = (pts, o = {}) => `<path d="${route(pts)}" style="${st({ fill: 'none', stroke: o.c ?? C.arrow, 'stroke-width': o.sw ?? 1.5, 'stroke-dasharray': o.dash, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })}"/>`;

  /* ── media ── */
  const img = (src, x, y, w, h) => `<image href="${IMG + src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" style="fill:none;stroke:${C.ink};stroke-width:1.6"/>`;
  const wave = (x, y, w, h, seed = 0, c = C.blue) => {
    let s = '';
    for (let i = 0, n = Math.floor(w / 4.2); i < n; i++) {
      const a = Math.min(1, 0.14 + 0.5 * Math.abs(Math.sin(i * 0.21 + seed)) * (0.35 + 0.65 * rnd(i + seed * 101)) + 0.5 * Math.exp(-(((i - n * 0.62) / 3.5) ** 2)));
      s += `<rect x="${r1(x + i * 4.2)}" y="${r1(y + ((1 - a) * h) / 2)}" width="2.2" height="${r1(Math.max(2, a * h))}" rx="1.1" style="fill:${c}"/>`;
    }
    return s;
  };
  const spec = (x, y, w, h, c0 = 0, cell = 6.2, rows = 6) => {
    let s = '';
    const cols = Math.floor(w / cell), rh = h / rows;
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const env = 0.5 + 0.5 * Math.sin((c0 + c) * 0.17) * Math.sin((c0 + c) * 0.053 + 1.3);
      const v = Math.max(0.06, Math.min(1, 0.1 + 0.55 * env * (0.3 + 0.7 * ((r + 1) / rows)) + 0.28 * (rnd((c0 + c) * 17 + r * 7) - 0.5)));
      s += `<rect x="${r1(x + c * cell)}" y="${r1(y + r * rh)}" width="${r1(cell - 0.9)}" height="${r1(rh - 0.9)}" style="fill:${C.blue};fill-opacity:${v.toFixed(2)}"/>`;
    }
    return s;
  };
  // a row of frame cells; fill(k) gives each cell's colour
  const cells = (x, y, n, w, h, gap, fill, o = {}) => {
    let s = '';
    for (let k = 0; k < n; k++) s += `<rect x="${r1(x + k * (w + gap))}" y="${y}" width="${r1(w)}" height="${h}" rx="${o.rx ?? 1.5}" style="fill:${fill(k)}"/>`;
    return s;
  };
  const chip = (x, y, s, on, w = 30, h = 30) => box(x, y, w, h, s, on ? 'tagblue' : 'plain', { size: 13, rx: 3, fill: on ? C.soft : C.card });
  const svg = (h, body, label) => `<svg class="fig-svg" viewBox="0 0 560 ${h}" role="img" aria-label="${label}">${body}</svg>`;

  /* ═══ AVRT: visual and audio teachers → their traces → LLM merger → one AV trace → training ═══ */
  const avrt = () => {
    I = 0;
    let s = '';
    s += g(caps(0, 26, 'Video') + [0, 1, 2, 3].map((k) => img(`avrt-frame${k + 1}.jpg`, (k % 2) * 58, 38 + Math.floor(k / 2) * 40, 54, 36)).join(''));
    s += g(caps(0, 164, 'Audio', C.blue) + wave(0, 178, 112, 32, 2));

    const vt = tag(142, 20, 'Visual reasoning teacher', 'ink', 12.5, 180);
    s += g(arrow([[118, 76], [138, 76]]) + vt.s + rect(142, 48, 180, 56, 'gray', { rx: 3 })
      + rich(152, 62, [['<think>', 'mono'], [' Scuba gear and a']])
      + rich(152, 76, [['mask, coral all around.']])
      + rich(152, 90, [['</think>', 'mono'], [' B · diving']]));
    const at = tag(142, 138, 'Audio reasoning teacher', 'tagblue', 12.5, 180);
    s += g(arrow([[118, 194], [138, 194]]) + at.s + rect(142, 166, 180, 56, 'soft', { rx: 3 })
      + rich(152, 180, [['<plan>', 'mono'], [' Identify the sound.']])
      + rich(152, 194, [['<reason>', 'mono'], [' Bubbles, muffled']])
      + rich(152, 208, [['speech. '], ['<summary>', 'mono'], [' B']]));

    s += g(arrow([[326, 76], [348, 76]]) + arrow([[326, 194], [348, 194]])
      + rect(352, 48, 36, 174, 'ink', { rx: 4 }) + text(370, 135, 'LLM merger · text only', { size: 12, weight: 600, rot: -90 }));
    s += g(arrow([[392, 135], [414, 135]]) + caps(418, 84, 'Audio-visual trace') + rect(418, 95, 142, 80, 'ink', { sw: 1.2, rx: 3 })
      + rich(428, 112.5, [['Bubbling water', 'blue'], [' in the']])
      + rich(428, 127.5, [['audio, '], ['scuba gear', 'ink'], [' in']])
      + rich(428, 142.5, [['the video. They’re']])
      + rich(428, 157.5, [['diving. ', 'b'], ['Answer B']]));

    s += g(arrow([[489, 179], [489, 236], [202, 236], [202, 248]]) + caps(0, 268, 'Train') + box(142, 252, 120, 32, 'SFT · cold start', 'plain', { size: 12.5, weight: 500, rx: 3 }));
    s += g(arrow([[266, 268], [288, 268]]) + box(292, 252, 90, 32, 'GRPO', 'plain', { size: 12.5, weight: 500, rx: 3 }));
    s += g(arrow([[386, 268], [408, 268]]) + box(412, 252, 148, 32, 'Student · 3B / 7B', 'solid', { size: 12.5, weight: 600, rx: 3 }));
    return svg(290, s, 'AVRT: a visual and an audio reasoning teacher each write a trace; a text-only LLM merges them into one audio-visual trace, used for SFT and then GRPO to train a 3B or 7B student');
  };

  /* ═══ TTA-Vid: frame sampler → video LLM → answers → majority reward → update both, at test time ═══ */
  const ttavid = () => {
    I = 0;
    const shade = [C.gray, C.gray2, C.ink];
    const R = [[1, 2, 2, 1, 2, 2], [2, 2, 1, 2, 2, 1], [0, 2, 0, 0, 1, 0]], Y = [37, 77, 117];
    let s = '';
    s += g(caps(0, 10, 'Frame sampler') + R.map((row, j) => cells(0, Y[j] - 13, 6, 15, 26, 4.4, (k) => shade[row[k]])).join(''));
    s += g(Y.map((y) => arrow([[118, y], [148, y]])).join('') + box(152, 24, 120, 106, 'Video LLM', 'ink', { sub: 'step-by-step', size: 15 }));
    s += g(Y.map((y) => arrow([[276, y], [302, y]])).join('') + chip(306, 22, 'B', true) + chip(306, 62, 'B', true) + chip(306, 102, 'D', false));
    s += g(line([[340, 37], [352, 37], [352, 117], [340, 117]], { c: C.line }) + line([[340, 77], [352, 77]], { c: C.line }) + arrow([[352, 77], [368, 77]])
      + box(372, 61, 100, 32, 'majority: B', 'soft', { size: 13, rx: 3 }) + note(372, 108, 'reward for matching') + note(372, 122, 'the majority'));
    s += g(arrow([[476, 77], [520, 77], [520, 186]]) + rect(0, 190, 560, 46, 'plain', { rx: 3 })
      + text(16, 206, 'Update at test time', { size: SZ.label, weight: 600, anchor: 'start' })
      + note(16, 223, 'The majority answer supplies a training label. No annotation is needed.'));
    s += g(arrow([[212, 190], [212, 134]], { c: C.blue }) + arrow([[56, 190], [56, 134]], { c: C.blue })
      + text(220, 162, 'update', { size: SZ.note, weight: 600, fill: C.blue, anchor: 'start' }) + text(64, 162, 'update', { size: SZ.note, weight: 600, fill: C.blue, anchor: 'start' }));
    return svg(240, s, 'TTA-Vid: a frame sampler feeds subsets of frames to a video LLM; the majority answer becomes the reward that updates the model and the sampler at test time, without labels');
  };

  /* ═══ Omni-R1: audio + question → Qwen2.5-Omni → a group of answers → advantage → GRPO update ═══ */
  const omnir1 = () => {
    I = 0;
    let s = '';
    s += g(caps(0, 8, 'Input') + rect(0, 18, 150, 38, 'soft', { rx: 3 }) + wave(12, 27, 126, 20, 1) + box(162, 18, 168, 38, 'question + 4 choices', 'plain', { size: 13, weight: 400, rx: 3 }));
    s += g(caps(392, 8, 'RL data')
      + `<circle cx="397" cy="29" r="4" style="fill:${C.blue}"/>` + note(408, 29, 'AVQA · audio + text', { fill: C.text })
      + `<circle cx="397" cy="47" r="3.4" style="fill:none;stroke:${C.ink};stroke-width:1.3"/>` + note(408, 47, 'ARC-Easy · text only', { fill: C.text }));
    s += g(arrow([[165, 60], [165, 82]]) + box(0, 86, 330, 42, 'Qwen2.5-Omni-7B', 'ink', { size: 15 }));
    const A = ['B', 'C', 'B', 'A', 'B', 'D'];
    s += g(arrow([[165, 132], [165, 150]]) + A.map((a, k) => chip(k * 57.2, 154, a, a === 'B', 44, 34)
      + text(k * 57.2 + 22, 203, a === 'B' ? 'r = 1' : 'r = 0', { size: SZ.note, fill: a === 'B' ? C.blue : C.mute })).join(''));
    s += g(box(0, 218, 330, 34, 'advantage = (r − mean) / std', 'gray', { size: 13, weight: 400, rx: 3 }));
    s += g(arrow([[334, 235], [372, 235], [372, 107], [334, 107]], { c: C.blue, sw: 1.4 })
      + text(384, 160, 'update', { size: SZ.label, weight: 600, fill: C.blue, anchor: 'start' })
      + note(384, 179, 'The group is its') + note(384, 194, 'own baseline in GRPO.'));
    return svg(256, s, 'Omni-R1: Qwen2.5-Omni answers each audio question several times; rewards are normalised within the group and the model is updated with GRPO. Training on text-only questions also helps.');
  };

  /* ═══ CAV-MAE Sync (bottom-up, as in the paper): frames + audio segments → encoder → per-frame tokens → heads ═══ */
  const cavmae = () => {
    I = 0;
    const vx = [0, 70, 140, 210], ax = [288, 358, 428, 498], order = [1, 3, 2, 4];
    let s = '';
    s += g(vx.map((x, k) => img(`sync-frame${order[k]}.jpg`, x, 252, 62, 44)).join('') + caps(0, 314, 'Video frames'));
    s += g(ax.map((x, k) => spec(x, 252, 62, 44, k * 10)).join('') + caps(288, 314, 'Audio · one segment per frame', C.blue));
    s += g([...vx, ...ax].map((x) => arrow([[x + 31, 248], [x + 31, 234]])).join('') + box(0, 196, 560, 34, 'CAV-MAE Sync encoder', 'ink', { size: 14 }));
    s += g(vx.map((x) => line([[x + 31, 196], [x + 31, 182]], { c: C.line }) + rect(x + 25, 158, 12, 24, 'ink', { sw: 1.3, rx: 2.5 })).join('')
      + ax.map((x) => line([[x + 31, 196], [x + 31, 182]], { c: C.line }) + rect(x + 25, 158, 12, 24, 'blue', { rx: 2.5 })).join(''));
    s += g([...vx, ...ax].map((x) => line([[x + 31, 158], [x + 31, 140]], { c: C.line })).join('') + line([[31, 140], [529, 140]], { c: C.line }));
    // classification
    s += g(caps(0, 10, 'Classification') + arrow([[136, 140], [136, 82]]) + box(0, 34, 272, 44, 'Classifier', 'plain', { sub: 'CLS + global tokens' }));
    // retrieval: similarity between audio tokens (rows) and frame tokens (columns)
    let m = caps(288, 10, 'Retrieval');
    const mx = 385.5, my = 26, c = 17, gp = 3;
    for (let i = 0; i < 4; i++) {
      m += rect(mx + i * (c + gp) + 4, my - 16, 9, 11, 'ink', { sw: 1.2, rx: 2 });
      m += rect(mx - 16, my + i * (c + gp) + 4, 11, 9, 'blue', { rx: 2 });
      for (let j = 0; j < 4; j++) m += `<rect x="${mx + j * (c + gp)}" y="${my + i * (c + gp)}" width="${c}" height="${c}" rx="2.5" style="fill:${i === j ? C.blue : C.card};stroke:${i === j ? C.blue : C.line};stroke-width:1"/>`;
    }
    m += note(478, 56, 'frame–audio') + note(478, 71, 'similarity');
    s += g(m + arrow([[424, 140], [424, 107]]));
    return svg(322, s, 'CAV-MAE Sync: video frames and the audio segment under each frame are encoded into one token per frame and per segment; the tokens feed a classifier and a frame-to-audio similarity for retrieval');
  };

  /* ═══ Text-driven acceleration (TPAMI 2023): document + video → VDAN+ → SAFFA agent → fast-forward ═══ */
  const tpami = () => {
    I = 0;
    let s = '';
    s += g(caps(0, 8, 'Document') + rect(0, 18, 140, 50, 'plain', { rx: 3 }) + rich(10, 36, [['Spread the butter on']], 10.5) + rich(10, 51, [['the bread, add ham…']], 10.5));
    s += g(caps(0, 92, 'Video') + cells(0, 102, 8, 14, 30, 4.57, (k) => (k % 3 === 1 ? C.gray2 : C.gray)));
    s += g(caps(166, 8, 'VDAN+', C.blue) + rect(166, 16, 140, 126, 'plain', { fill: 'none', stroke: C.blue, sw: 1.1, dash: '4 4', rx: 6 })
      + arrow([[144, 43], [172, 43]]) + box(176, 25, 120, 36, 'Text encoder', 'plain', { size: 12.5, weight: 500, rx: 3 })
      + arrow([[144, 117], [172, 117]]) + box(176, 99, 120, 36, 'Video encoder', 'plain', { size: 12.5, weight: 500, rx: 3 }));
    s += g(line([[300, 43], [326, 43], [326, 117], [300, 117]]) + `<circle cx="326" cy="80" r="4" style="fill:${C.blue}"/>` + arrow([[330, 80], [352, 80]])
      + rect(356, 18, 204, 132, 'ink', { rx: 4 }) + caps(368, 32, 'SAFFA agent')
      + box(368, 44, 86, 32, 'Policy π', 'plain', { size: 12.5, weight: 500, rx: 3 }) + box(462, 44, 86, 32, 'Value V', 'plain', { size: 12.5, weight: 500, rx: 3 })
      + caps(368, 92, 'Actions') + chip(368, 102, 'slower', false, 56, 32) + chip(430, 102, 'keep', false, 56, 32) + chip(492, 102, 'faster', true, 56, 32));
    s += g(box(176, 160, 120, 30, 'target speed-up', 'plain', { size: 12, weight: 400, rx: 3 }) + arrow([[300, 175], [336, 175], [336, 132], [352, 132]]));
    s += g(arrow([[458, 154], [458, 218]]) + cells(0, 222, 40, 11.08, 22, 3, (k) => ((k >= 6 && k <= 12) || (k >= 24 && k <= 30) ? C.blue : k % 4 === 0 ? C.ink : C.gray))
      + caps(0, 258, 'Fast-forward video') + note(560, 258, 'slower when the action matches the text', { anchor: 'end' }));
    return svg(266, s, 'Text-driven video acceleration: VDAN+ embeds the document and the video in one space; the SAFFA agent, given a target speed-up, chooses to slow down, keep or speed up, producing the fast-forward video');
  };

  /* ═══ Straight to the Point (CVPR 2020): recipe + frame → VDAN → agent → skip actions, rewarded ═══ */
  const cvpr20 = () => {
    I = 0;
    const trap = (x, y, w, h, blue) => `<polygon points="${x},${y} ${x + w},${y + h * 0.22} ${x + w},${y + h * 0.78} ${x},${y + h}" style="fill:${blue ? C.soft : C.fill};stroke:${blue ? C.blue : C.gray2};stroke-width:1.3;stroke-linejoin:round"/>`;
    let s = '';
    s += g(caps(0, 8, 'Recipe') + rect(0, 18, 150, 46, 'plain', { rx: 3 }) + rich(10, 34, [['Spread butter on the']], 10.5) + rich(10, 49, [['bread, add the ham…']], 10.5));
    s += g(caps(0, 90, 'Input frame') + rect(0, 100, 72, 46, 'gray', { rx: 3 }) + `<circle cx="36" cy="123" r="9" style="fill:${C.ink}"/>` + rect(0, 100, 72, 46, 'plain', { fill: 'none', stroke: C.ink, sw: 1.6, rx: 3 }));
    s += g(caps(178, 8, 'VDAN') + arrow([[154, 41], [174, 41]]) + trap(178, 18, 44, 46, true) + arrow([[76, 123], [174, 123]]) + trap(178, 100, 44, 46, false)
      + rect(232, 29, 10, 24, 'blue', { rx: 2.5 }) + rect(232, 111, 10, 24, 'ink', { sw: 1.3, rx: 2.5 }));
    s += g(line([[246, 41], [266, 41], [266, 123], [246, 123]]) + arrow([[266, 82], [292, 82]]) + box(296, 60, 80, 44, 'Agent', 'ink', { size: 15 }));
    s += g(arrow([[380, 82], [406, 82]]) + rect(410, 56, 150, 52, 'plain', { rx: 3 })
      + [['«', 'slower', 440], ['∅', 'keep', 485], ['»', 'faster', 530]].map(([a, l, x]) => text(x, 75, a, { size: 17, weight: 600, fill: a === '»' ? C.blue : C.ink }) + text(x, 95, l, { size: SZ.sub, fill: C.mute })).join(''));
    s += g(arrow([[485, 52], [485, 34], [336, 34], [336, 56]], { c: C.blue, dash: '4 3' }) + text(410, 24, 'reward', { size: SZ.note, weight: 600, fill: C.blue }));
    s += g(arrow([[485, 112], [485, 160]]) + cells(0, 164, 40, 11.08, 22, 3, (k) => ((k >= 8 && k <= 13) || (k >= 27 && k <= 31) ? C.blue : k % 5 === 0 ? C.ink : C.gray))
      + caps(0, 202, 'Fast-forward video') + note(560, 202, 'skims what the recipe does not describe', { anchor: 'end' }));
    return svg(212, s, 'Straight to the Point: VDAN embeds the recipe text and the current frame; an RL agent chooses to slow down, keep or speed up, rewarded when the frames match the text');
  };

  /* ═══ Personalized fast-forward (WACV 2020): one video, each user's interests, each user's hyperlapse ═══ */
  const wacv20 = () => {
    I = 0;
    const N = 24, X0 = 170, CW = (390 - (N - 1) * 3) / N;
    const interest = (peaks, k) => peaks.reduce((v, [c, w]) => v + Math.exp(-(((k - c) / w) ** 2)), 0);
    const curve = (y, h, peaks, c) => {
      let d = `M${X0} ${y + h}`;
      for (let x = 0; x <= 390; x += 5) d += ` L${r1(X0 + x)} ${r1(y + h - Math.min(1, interest(peaks, (x / 390) * (N - 1))) * h)}`;
      return `<path d="${d} L${X0 + 390} ${y + h} Z" style="fill:${c === C.blue ? C.soft : C.fill};stroke:${c};stroke-width:1.3;stroke-linejoin:round"/>`;
    };
    const user = (y, name, likes, peaks, c) => {
      const on = (k) => interest(peaks, k) > 0.5;
      return g(rect(0, y, 150, 64, 'plain', { rx: 3, stroke: c === C.blue ? C.blue : C.line }) + text(12, y + 18, name, { size: SZ.label, weight: 600, anchor: 'start', fill: c })
        + note(12, y + 36, 'social-network posts:', { size: SZ.sub }) + note(12, y + 50, likes, { size: SZ.sub, fill: C.text }))
        + g(arrow([[154, y + 32], [166, y + 32]]) + curve(y, 36, peaks, c) + cells(X0, y + 42, N, CW, 22, 3, (k) => (on(k) ? c : C.gray)));
    };
    let s = g(caps(0, 20, 'Input video') + cells(X0, 8, N, CW, 24, 3, () => C.gray2));
    s += user(52, 'User 1', 'people, vehicles', [[5, 1.8], [16, 2.2]], C.ink);
    s += user(146, 'User 2', 'buildings, nature', [[1, 1.6], [11, 1.6], [21.5, 1.8]], C.blue);
    s += g(caps(0, 236, 'Semantic hyperlapse per user') + note(560, 236, 'same video, a different cut for each viewer', { anchor: 'end' }));
    return svg(244, s, 'Personalized fast-forward: interests inferred from each user\'s social-network posts decide which frames of the same video each user\'s hyperlapse keeps');
  };

  /* ═══ Auditory annoyance (IROS 2019): the recorded route, with its turns, straight and stops ═══ */
  const iros19 = () => {
    I = 0;
    const P = [[150, 230], [60, 230], [60, 140], [220, 140], [220, 60], [500, 60], [500, 170], [380, 170], [380, 230], [150, 230]];
    const T = [[60, 230, -1, 1], [60, 140, -1, -1], [220, 140, 1, 1], [220, 60, -1, -1], [500, 60, 1, -1], [500, 170, 1, 1], [380, 170, -1, -1], [380, 230, 1, 1]];
    const d = route(P, 14);
    let s = '';
    let grid = '';
    for (let x = 20; x <= 560; x += 80) grid += line([[x, 22], [x, 262]], { c: C.gray, sw: 1 });
    for (let y = 30; y <= 262; y += 50) grid += line([[0, y], [560, y]], { c: C.gray, sw: 1 });
    s += g(caps(0, 8, 'Recorded route') + grid);
    s += g(`<path d="${route([[244, 60], [476, 60]])}" style="fill:none;stroke:${C.blue};stroke-width:9;stroke-linecap:round;opacity:.28"/>` + text(360, 44, 'L1 · straight', { size: SZ.sub, weight: 600, fill: C.blue }));
    s += g(`<path class="f-ar" pathLength="1" d="${d}" style="fill:none;stroke:${C.ink};stroke-width:2.2;stroke-linejoin:round"/>`);
    s += g(T.map(([x, y, dx, dy], k) => `<circle cx="${x + dx * 16}" cy="${y + dy * 16}" r="10" style="fill:${C.card};stroke:${C.ink};stroke-width:1.2"/>` + text(x + dx * 16, y + dy * 16, 'T' + (k + 1), { size: 9.5, weight: 600 })).join(''));
    const stop = (x, y, vert, l, lx, ly) => `<path d="M${vert ? x - 8 : x} ${vert ? y : y - 8} L${vert ? x + 8 : x} ${vert ? y : y + 8}" style="stroke:${C.blue};stroke-width:3.4;stroke-linecap:round"/>` + text(lx, ly, l, { size: SZ.sub, weight: 600, fill: C.blue });
    s += g(stop(290, 230, false, 'S1', 290, 248) + stop(500, 115, true, 'S2', 520, 115));
    s += g(`<circle cx="150" cy="230" r="5" style="fill:${C.blue}"/>` + note(150, 249, 'start · end', { anchor: 'middle', fill: C.blue, size: SZ.sub })
      + (still.matches ? '' : `<circle r="4.5" style="fill:${C.blue}"><animateMotion dur="16s" fill="freeze" path="${d}"/></circle>`));
    s += g(`<circle cx="6" cy="282" r="7" style="fill:${C.card};stroke:${C.ink};stroke-width:1.2"/>` + note(20, 282, 'turn', { size: SZ.sub })
      + `<path d="M70 282 H96" style="stroke:${C.blue};stroke-width:8;stroke-linecap:round;opacity:.28"/>` + note(104, 282, 'straight', { size: SZ.sub })
      + `<path d="M166 275 V289" style="stroke:${C.blue};stroke-width:3.4;stroke-linecap:round"/>` + note(176, 282, 'stop', { size: SZ.sub }));
    return svg(292, s, 'Auditory annoyance and driving style: the recorded drive followed one route, segmented into turns, a long straight and stops');
  };

  // DeCoDe, Fig. 1. One example per class, with the three illustrated
  // “Yes” scores from the paper. These are logits, not probabilities.
  const decode = () => {
    I = 0;
    const scores = [64.9, 89.3, 37.1], best = scores.indexOf(Math.max(...scores));
    const ys = [56, 144, 232];
    let s = g(caps(0, 90, 'Query image') + img('decode-query.jpg', 0, 104, 110, 80));
    s += g(caps(154, 8, 'One per class') + ys.map((y, i) =>
      img(`decode-${i + 1}.jpg`, 154, y - 28, 76, 56)
      + note(192, y + 40, `Class ${i + 1}`, { anchor: 'middle', fill: C.text })
    ).join(''));
    s += g(line([[114, 144], [133, 144]]) + line([[133, 56], [133, 232]])
      + ys.map(y => arrow([[133, y], [150, y]])).join(''));
    s += g(ys.map(y => arrow([[234, y], [260, y]])).join('')
      + rect(264, 28, 106, 232, 'ink')
      + text(317, 124, 'Multimodal\nLLM', { size: 15, weight: 600 })
      + note(317, 165, '“Same pose?”', { anchor: 'middle', size: 12, fill: C.text }));
    s += g(caps(426, 8, '“Yes” logit', C.blue, 'middle') + ys.map((y, i) =>
      arrow([[374, y], [396, y]]) + chip(400, y - 16, scores[i], i === best, 52, 32)
    ).join(''));
    s += g(line([[456, 56], [468, 56], [468, 232], [456, 232]])
      + arrow([[456, 144], [484, 144]], { c: C.blue })
      + caps(524, 114, 'Highest', C.mute, 'middle')
      + box(488, 126, 72, 36, `Class ${best + 1}`, 'solid'));
    return svg(280, s, 'DeCoDe compares the query with one example from each class. Class 2 gets the highest “Yes” logit (89.3). With several examples per class, the model averages their logits before choosing the highest-scoring class.');
  };

  // An annotated example from AVRT, Fig. 1. The audio is schematic, so
  // the caption describes the clip as a whole rather than individual frames.
  const overview = () => {
    const cues = [
      ['Scuba gear', 52, 31], ['Coral reef', 90, 37],
      ['Diving mask', 54, 7], ['Hand gesture', 99, 31],
    ];
    let s = cues.map(([label, x, y], i) => {
      const joint = Math.max(50, Math.min(87, x));
      return `<g transform="translate(${i * 141} 0)">
        ${text(68.5, 9, label, { size: 12.5, weight: 560 })}
        <image href="${IMG}avrt-frame${i + 1}.jpg" y="36" width="137" height="68.5"/>
        <path d="M68.5 20 V24 L${joint} 31 V36" fill="none" stroke="${C.arrow}" stroke-width="1.25"/>
        <path d="M${joint} 36 L${x} ${36 + y}" fill="none" stroke="white" stroke-width="1.25"/>
        <circle cx="${x}" cy="${36 + y}" r="3" fill="#17191f" stroke="white" stroke-width="1.6"/>
      </g>`;
    }).join('');
    // Fine ruler and an envelope with a few distinct bursts.
    for (let i = 0; i <= 80; i++) {
      s += `<path d="M${7*i} 111 v${i % 20 === 0 ? 8 : i % 5 === 0 ? 5 : 2}" stroke="${i % 20 === 0 ? C.arrow : C.line}"/>`;
    }
    const peaks = [[11,5,.64],[24,3,.37],[41,7,.94],[58,4,.65],[70,4,.31],[93,8,.75],[103,4,.61],[123,5,1],[142,5,.49]];
    for (let i = 0; i < 156; i++) {
      const envelope = peaks.reduce((sum,[p,w,h]) => sum + h * Math.exp(-(((i-p)/w)**2)), .075);
      const v = r1(1.6 + (9 + 17 * rnd(i)) * envelope);
      s += `<path d="M${r1(1 + i * 3.6)} ${148-v} v${2*v}" stroke="${C.blue}" stroke-width="2.1" stroke-linecap="round"/>`;
    }
    s += `<path class="bracket" d="M0 182v7h169 M391 189h169v-7" stroke="${C.blue}" fill="none" stroke-width="1.1"/>`
      + text(280, 189, 'Bubbling water and muffled speech', { size: 12.5, weight: 560, fill: C.blue });
    return svg(199, s, 'Four frames from AVRT show a scuba diver gesturing near a coral reef. The illustrated waveform represents bubbling water and muffled speech.');
  };

  const BY = { overview, decode, avrt, ttavid, omnir1, cavmae, tpami, cvpr20, wacv20, iros19 };
  return (id) => (BY[id] ? BY[id]() : '');
})();
