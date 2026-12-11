(() => {
const S = SITE, app = document.getElementById('app');
const pad = (n) => String(n).padStart(2, '0');
const ICON = {
  out: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 2h6v6M10 2 3 9"/></svg>',
  code: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 3 1.5 6 4 9M8 3l2.5 3L8 9"/></svg>',
  doc: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 1.5h4l2.5 2.5v6.5h-6.5z M7 1.5V4h2.5"/></svg>',
  cite: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1.5v6.5M3 5.5 6 8.5l3-3M2 10.5h8"/></svg>',
};
const icon = (k) => ({ Code: ICON.code, arXiv: ICON.doc, Paper: ICON.doc, BibTeX: ICON.cite })[k] || ICON.out;
const acts = (p) => `<div class="acts">${p.links.map(([k, u], j) => `<a class="${j === 0 ? 'primary' : ''}" href="${u}">${icon(k)}${k}</a>`).join('')}</div>`;
const sheet = (p) => `<a class="sheet" href="${p.pdf}" aria-label="${p.documentLabel === 'PDF' ? "Open PDF" : "View paper on IEEE Xplore"}"><span class="sheet__pg${p.page ? '' : ' sheet__pg--type'}">${p.page
  ? `<img src="${p.page}" alt="" loading="lazy" decoding="async" width="1000" height="1294">`
  : `<span class="sheet__in"><small>${p.venue} ${p.year}</small><b>${p.title}</b><span>${p.authors}</span><span class="sheet__summary">${p.summary || p.blurb}</span></span>`}<span class="sheet__tag">${p.documentLabel}</span></span></a>`;
const svg = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const arrow = svg('<path d="M4 12h16m-7-7 7 7-7 7"/>');
const expand = svg('<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>');
const overviewButton = `<button type="button" class="overview-toggle" aria-expanded="false" aria-controls="research-overview">
  Research overview <span aria-hidden="true">Expand</span>${svg('<path d="M5 12h14M12 5v14"/>')}
</button>`;
const paperHint = `<div class="hint" aria-hidden="true">
  ${arrow}<span>Hover over a <b>paper</b> to see how it works</span>
</div>`;
const profiles = [...S.links, {card:'mail', k:'Email', href:'mailto:' + S.email()}];
app.innerHTML = `
  <header class="top">
    <img class="me" src="${S.photo}" alt="Portrait of ${S.name}" width="88" height="88" fetchpriority="high">
    <div class="identity"><h1>${S.name}</h1><p>${S.role} · ${S.place}</p></div>
    <div class="meta">
      <span class="time">${svg('<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>')}<span id="clock"></span></span>
      <button class="theme" type="button" aria-label="Toggle dark mode"></button>
    </div>
    <nav class="links" aria-label="Profiles and contact">
      ${profiles.map(({card, href, k}) => `<a href="${href}" data-card="${card}" aria-label="${card === 'cv' ? 'CV (PDF)' : k}">${card === 'x' ? 'X' : k}${card === 'cv' ? '<small>PDF</small>' : ''}</a>`).join('')}
    </nav>
  </header>

  <section class="about">
    <h2>About</h2>
    <p>${S.bio}</p>
    <p>${S.before}</p>
    <a class="now" href="${S.now.href}" data-card="meta"><img src="${S.cards.meta.logo}" alt="" width="22" height="15">${S.now.text}</a>
    <div class="inline-research">${overviewButton}</div>
  </section>

  <section class="papers">
    <h2>Papers</h2>
    <div class="margin-note">
      ${overviewButton}
      <div class="hint" aria-hidden="true">${arrow}<span>Hover to preview a paper</span></div>
    </div>
    <div id="papers">
      ${S.pubs.map((p, i) => `
        <div class="item">
          <a class="row" href="${p.href}" data-i="${i}">
            <span class="paper-name"><b>${p.short}</b><span>${p.blurb}</span></span>
            <span class="venue${p.star ? ' star' : ''}">${p.venue} ${p.year}</span>
            <span class="direction">${arrow}</span>
          </a>
          <div class="inline" id="detail-${p.id}" hidden></div>
        </div>`).join('')}
    </div>
  </section>

  <section class="work"><h2>Work</h2>
    ${S.roles.map((r) => `<div class="line"><span><a href="${r.href}"${r.card ? ` data-card="${r.card}"` : ''}>${r.org}</a><span class="role">${r.what}</span></span><span class="date">${r.when}</span></div>`).join('')}
  </section>

  <section><h2>News</h2><div id="news">
    ${S.news.map((n, i) => `<div class="line"${i > 3 ? ' hidden' : ''}><span class="date">${n.d}</span><span>${n.t}</span></div>`).join('')}
    <button class="more" type="button" aria-expanded="false">More news ↓</button>
  </div></section>

  <section><h2>Service</h2>
    ${S.service.map((s) => `<div class="line"><span>${s.t}</span><span class="date">${s.role}</span></div>`).join('')}
  </section>`;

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
const caption = p => `
  <div class="caption">
    <div><div class="kicker">${p.venue} ${p.year}<span>${p.topic}</span></div>
      <h3>${p.full}</h3>
      <p class="authors">${p.authors}</p></div>
    ${sheet(p)}
  </div>
  ${acts(p)}`;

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
    <div class="details" aria-live="polite" aria-atomic="true"></div>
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
  rows[current]?.removeAttribute('aria-current');
  current = i;
  board.hidden = i === -1;
  setOverview(expandOverview);
  if (board.hidden) {
    art.replaceChildren();
    stage.querySelector('.details').replaceChildren();
    return;
  }
  rows[i].setAttribute('aria-current', 'true');
  stage.querySelector('#figure-title').textContent = S.pubs[i].short;
  stage.querySelector('#counter').innerHTML = `<b>${pad(i + 1)}</b> / ${pad(count)}`;
  stage.querySelector('.enlarge').dataset.zoom = i;
  art.innerHTML = figure(i);
  stage.querySelector('.details').innerHTML = caption(S.pubs[i]);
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
  panel.innerHTML = open ? figure(i) + caption(S.pubs[i]) : '';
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
