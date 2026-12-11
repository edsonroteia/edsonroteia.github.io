/* Hover a row, and its drawing comes to you.
 * Rows carry data-peek="<scene>" (and optionally data-peek-label). One floating
 * host with data-scene follows the pointer ("cursor") or rides the row it is on
 * ("rail"), and swaps its line-art scene as you move between rows. */
window.Peek = function (opts) {
  const el = opts.el;
  if (!el || matchMedia('(hover: none)').matches) return;
  const mode = opts.mode || 'cursor';
  const label = el.querySelector('[data-peek-label]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, on = false, cur = null, rot = 0;

  const place = (e, row) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (mode === 'rail') {
      const r = row.getBoundingClientRect();
      tx = opts.railX ? opts.railX(r, w) : r.right + 32;
      ty = r.top + r.height / 2 - h / 2;
    } else {
      const ox = opts.offset ? opts.offset[0] : 28, oy = opts.offset ? opts.offset[1] : -h / 2;
      tx = e.clientX + ox;
      if (tx + w > innerWidth - 12) tx = e.clientX - ox - w;
      ty = Math.min(innerHeight - h - 12, Math.max(12, e.clientY + oy));
    }
  };

  const show = (row, e) => {
    if (row !== cur) {
      cur = row;
      el.dataset.scene = row.dataset.peek;
      if (label) label.textContent = row.dataset.peekLabel || '';
      el.classList.remove('peek-swap');
      void el.offsetWidth;
      el.classList.add('peek-swap');
    }
    if (!on) {
      place(e, row);
      // first appearance starts at the target so it doesn't fly in from afar
      if (mode === 'rail' || !el.classList.contains('peek-on')) { x = tx; y = ty; }
    }
    on = true;
    el.classList.add('peek-on');
  };

  const rows = document.querySelectorAll(opts.selector || '[data-peek]');
  rows.forEach((row) => {
    row.addEventListener('pointerenter', (e) => show(row, e));
    row.addEventListener('pointermove', (e) => { show(row, e); place(e, row); });
    row.addEventListener('pointerleave', () => {
      on = false;
      cur = null;
      setTimeout(() => { if (!on) el.classList.remove('peek-on'); }, 60);
    });
    row.addEventListener('focus', () => {
      const r = row.getBoundingClientRect();
      show(row, { clientX: r.right, clientY: r.top + r.height / 2 });
      place({ clientX: r.right, clientY: r.top + r.height / 2 }, row);
    });
    row.addEventListener('blur', () => { on = false; el.classList.remove('peek-on'); });
  });

  // ?peek=<n> pins the drawing on row n (used by the options board to show the hover state)
  const demo = new URLSearchParams(location.search).get('peek');
  if (demo !== null && rows[+demo]) {
    setTimeout(() => {
      const row = rows[+demo], r = row.getBoundingClientRect();
      const e = { clientX: r.left + Math.min(r.width * 0.45, 260), clientY: r.top + r.height / 2 };
      show(row, e); place(e, row); x = tx; y = ty;
      row.classList.add('is-peeked');
    }, 250);
  }

  const k = still ? 1 : opts.ease || 0.2;
  const loop = () => {
    const nx = x + (tx - x) * k;
    const vx = nx - x;
    x = nx;
    y += (ty - y) * k;
    rot += ((opts.tilt === false || still ? 0 : Math.max(-7, Math.min(7, vx * 0.35))) - rot) * 0.2;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};
