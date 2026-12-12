(() => {
const S = SITE, app = document.getElementById('app');
const pad = (n) => String(n).padStart(2, '0');
const svg = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const arrow = svg('<path d="M4 12h16m-7-7 7 7-7 7"/>');
const expand = svg('<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>');
const paperHint = `<div class="hint" aria-hidden="true">
  ${arrow}<span>Hover over a <b>paper</b> to see how it works</span>
</div>`;
app.querySelector('[data-card="mail"]').href = 'mailto:' + S.email();
clock(document.getElementById('clock'), (t) => `${S.city} ${t}`);
document.querySelector('.more').addEventListener('click', ({currentTarget: b}) => {
  const opening = b.getAttribute('aria-expanded') === 'false';
  document.querySelectorAll('#news .line:nth-child(n+5)').forEach(r => r.hidden = !opening);
  b.setAttribute('aria-expanded', opening);
  b.textContent = opening ? 'Less news ↑' : 'More news ↓';
});
const theme = document.querySelector('.theme');
const root = document.documentElement;
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
theme.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = t;
  theme.setAttribute('aria-pressed', t === 'dark');
  try { localStorage.setItem('nl-theme', t); } catch (e) {}
});

const stage = document.getElementById('stage');
const viewer = document.getElementById('viewer');
const rows = [...document.querySelectorAll('#papers .row')];
// Each paper has one citation. Move it between the list and the desktop preview.
const details = rows.map(row => row.nextElementSibling.querySelector('.details'));
const count = rows.length;
const wide = matchMedia('(min-width: 1000px) and (min-height: 580px) and (hover: hover)');
const q = new URLSearchParams(location.search);
const initial = Number(q.get('demo') ?? q.get('open') ?? -1);
let current = rows[initial] ? initial : -1;
const figure = i => `
  <button type="button" class="art" data-zoom="${i}" aria-label="Enlarge ${S.pubs[i].short} method figure">
    <span class="fig">${FIGS(S.pubs[i].id)}</span>
    ${wide.matches ? '' : '<span class="expand">' + expand + '</span>'}
  </button>`;

const topics = [
  {
    id: 'cavmae', title: 'Audio-visual alignment',
    question: 'Which sounds go with each frame?',
    sketch: `<g stroke="var(--line)"><path d="M6 4h32v32H6z M6 12h32M6 20h32M6 28h32M14 4v32M22 4v32M30 4v32"/></g>
      <path fill="var(--blue)" d="M6 4h8v8H6z M14 12h8v8h-8z M22 20h8v8h-8z M30 28h8v8h-8z"/>`,
  },
  {
    id: 'avrt', title: 'Multimodal reasoning',
    question: 'How can a model explain an answer using sound and vision?',
    sketch: `<path d="M2 5h14v10H2z M19 10h3q3 0 3 3v7h6" stroke="currentColor"/>
      <path d="M2 29v3m3-6v8m3-11v14m3-10v6m3-8v10m3-7v4m3-2h2q3 0 3-3v-7" stroke="var(--blue)"/>
      <path d="M31 13h12v14H31z M34 17h6m-6 3h6m-6 3h3" stroke="currentColor"/>`,
  },
  {
    id: 'ttavid', title: 'Test-time adaptation',
    question: 'Can a model learn from a new video without labels?',
    sketch: `<path stroke="currentColor" d="M4 5h6v11H4z M14 5h6v11h-6z M24 5h6v11h-6z M34 5h6v11h-6z"/>
      <path fill="currentColor" d="M4 5h6v11H4z M24 5h6v11h-6z"/>
      <path stroke="var(--blue)" d="M37 20v4q0 7-7 7H14q-7 0-7-7v-3m-4 4 4-5 4 5"/>`,
  },
];
const topicRow = ({id, title, question, sketch}) => {
  const i = S.pubs.findIndex(p => p.id === id);
  if (i < 0) return '';
  return `<button type="button" class="topic" data-topic="${i}">
    <svg viewBox="0 0 44 40" fill="none" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${sketch}</svg>
    <span><b>${title}</b><span>${question}</span></span>
    <span class="method-link">${S.pubs[i].short}${arrow}</span>
  </button>`;
};
stage.innerHTML = `
  <div class="overview" id="research-overview" hidden>
    <header class="tools">
      <h2>Research overview</h2>
      <button type="button" class="tool close-overview" aria-label="Close research overview">${svg('<path d="M5 5l14 14m0-14L5 19"/>')}</button>
    </header>
    <p class="research-intro">${S.research}</p>
    <div class="example">${FIGS('overview')}</div>
    ${topics.map(topicRow).join('')}
    ${paperHint}
  </div>
  <div class="board" hidden>
    <header class="tools">
      <button type="button" class="back" aria-label="Show research overview">${arrow}<span>Overview</span></button>
      <span id="figure-title"></span><span id="counter"></span>
      <button type="button" class="tool prev" aria-label="Previous paper">${arrow}</button>
      <button type="button" class="tool next" aria-label="Next paper">${arrow}</button>
      <button type="button" class="tool enlarge" aria-label="Enlarge figure">${expand}</button>
      <button type="button" class="tool close-paper" aria-label="Close paper preview">${svg('<path d="M5 5l14 14m0-14L5 19"/>')}</button>
    </header>
    <div id="art"></div>
    <div id="paper-info" aria-live="polite" aria-atomic="true"></div>
  </div>`;
const overview = stage.querySelector('.overview');
const inlineResearch = app.querySelector('.inline-research');
const openers = [...app.querySelectorAll('.overview-toggle')];
const board = stage.querySelector('.board');
const art = stage.querySelector('#art');
let pendingHover;
const cancelHover = () => {
  clearTimeout(pendingHover);
  pendingHover = null;
};
function setOverview(open) {
  overview.hidden = !open;
  for (const button of openers) button.setAttribute('aria-expanded', String(open));
  app.classList.toggle('show-notes', !open && board.hidden);
}
const show = (i, expandOverview = false) => {
  cancelHover();
  if (!wide.matches || (i === current && art.firstChild)) return;
  if (current >= 0) {
    rows[current].removeAttribute('aria-current');
    rows[current].nextElementSibling.append(details[current]);
  }
  current = i;
  board.hidden = i === -1;
  setOverview(expandOverview);
  if (board.hidden) {
    art.replaceChildren();
    return;
  }
  rows[i].setAttribute('aria-current', 'true');
  stage.querySelector('#figure-title').textContent = S.pubs[i].short;
  stage.querySelector('#counter').innerHTML = `<b>${pad(i + 1)}</b> / ${pad(count)}`;
  stage.querySelector('.enlarge').dataset.zoom = i;
  art.innerHTML = figure(i);
  stage.querySelector('#paper-info').append(details[i]);
};
overview.addEventListener('click', e => {
  const topic = e.target.closest('[data-topic]');
  if (!topic) return;
  const i = Number(topic.dataset.topic);
  if (wide.matches) {
    show(i);
    stage.querySelector('.back').focus({preventScroll: true});
  } else {
    setOverview(false);
    toggle(i, true);
    rows[i].focus({preventScroll: true});
    rows[i].scrollIntoView({block: 'start'});
  }
});
const openOverview = () => {
  show(-1, true);
  overview.querySelector('.close-overview').focus({preventScroll: true});
};
const reset = () => {
  if (wide.matches) show(-1);
  else setOverview(false);
  app.querySelector(wide.matches ? '.margin-note .overview-toggle' : '.inline-research .overview-toggle').focus({preventScroll: true});
};
openers.forEach(button => button.onclick = () => {
  if (wide.matches) openOverview();
  else setOverview(overview.hidden);
});
overview.querySelector('.close-overview').onclick = reset;
stage.querySelector('.close-paper').onclick = reset;
stage.querySelector('.back').onclick = openOverview;
stage.querySelector('.prev').onclick = () => show((current + count - 1) % count);
stage.querySelector('.next').onclick = () => show((current + 1) % count);
stage.addEventListener('keydown', e => {
  if (current >= 0 && e.key === 'ArrowLeft' && !e.altKey && !e.metaKey) {
    e.preventDefault();
    rows[current].focus();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (!overview.hidden || (wide.matches && current >= 0)) && !viewer.open && !document.querySelector('.hc.on')) reset();
});
// Let tall captions scroll into view before the panel sticks.
new ResizeObserver(([entry]) => {
  stage.style.setProperty('--stage-height', entry.contentRect.height + 'px');
}).observe(stage);

// At smaller widths, render just the open figure in the publication list.
function toggle(i, open) {
  const row = rows[i], panel = row.nextElementSibling;
  row.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
  panel.querySelector('.inline-figure').innerHTML = open ? figure(i) : '';
  if (open) current = i;
}
function layout() {
  cancelHover();
  const expanded = !overview.hidden;
  (wide.matches ? stage : inlineResearch).append(overview);
  rows.forEach((row, i) => {
    row.removeAttribute('aria-current');
    if (wide.matches) {
      toggle(i, false);
      for (const attr of ['aria-controls','aria-expanded','role']) row.removeAttribute(attr);
    } else {
      if (i === current) row.nextElementSibling.append(details[i]);
      row.setAttribute('role','button');
      row.setAttribute('aria-controls', row.nextElementSibling.id);
      toggle(i, i === current);
    }
  });
  if (wide.matches) show(expanded ? -1 : current, expanded);
  else {
    board.hidden = true;
    art.replaceChildren();
    setOverview(expanded);
  }
}
rows.forEach((row,i) => {
  // Give the first hover time to settle before moving the list. Once open,
  // keep the selection as the row slides away, and switch papers quickly.
  row.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons || !wide.matches || viewer.open || i === current || pendingHover) return;
    pendingHover = setTimeout(() => show(i), overview.hidden && board.hidden ? 200 : 70);
  });
  row.addEventListener('pointerleave', cancelHover);
  row.addEventListener('pointerdown', cancelHover);
  row.addEventListener('focus', () => {
    if (row.matches(':focus-visible')) show(i);
  });
  row.addEventListener('keydown', e => {
    if (e.key === ' ' && !wide.matches) { e.preventDefault(); row.click(); }
    if (e.key === 'ArrowRight' && wide.matches && !e.altKey && !e.metaKey) {
      e.preventDefault();
      stage.querySelector('.art').focus();
    }
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (d) { e.preventDefault(); rows[(i + d + count) % count].focus(); }
  });
  row.addEventListener('click', e => {
    if (wide.matches || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    toggle(i, row.nextElementSibling.hidden);
    if (row.nextElementSibling.hidden && i === current) current = -1;
  });
});
document.addEventListener('click', e => {
  const button = e.target.closest('[data-zoom]');
  if (!button) return;
  const p = S.pubs[button.dataset.zoom];
  viewer.querySelector('h2').textContent = p.short;
  viewer.querySelector('.zoom').innerHTML = FIGS(p.id);
  const diagram = viewer.querySelector('svg');
  viewer.querySelector('p').textContent = diagram.getAttribute('aria-label');
  diagram.setAttribute('aria-hidden', 'true'); // The caption repeats the same description.
  viewer.querySelector('.zoom').scrollLeft = 0;
  viewer.showModal();
});
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => viewer.querySelector('.zoom').replaceChildren());
layout();
wide.addEventListener('change', layout);
HoverCards();
})();
