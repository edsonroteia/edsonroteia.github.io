// Run from the repository with node scripts/render-home.cjs [--check].
// Generate only the marked sections so GitHub Pages serves the full page as-is.
const fs = require('node:fs');
const path = require('node:path');
const S = require('../assets/content.js');
const escape = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const ICON = {
  out: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 2h6v6M10 2 3 9"/></svg>',
  code: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 3 1.5 6 4 9M8 3l2.5 3L8 9"/></svg>',
  doc: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 1.5h4l2.5 2.5v6.5h-6.5z M7 1.5V4h2.5"/></svg>',
  cite: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 1.5v6.5M3 5.5 6 8.5l3-3M2 10.5h8"/></svg>',
};
const icon = (k) => ({ Code: ICON.code, arXiv: ICON.doc, Paper: ICON.doc, BibTeX: ICON.cite })[k] || ICON.out;
const acts = (p) => `<div class="acts">${p.links.map(([k, u], j) => `<a class="${j === 0 ? 'primary' : ''}" href="${escape(u)}" aria-label="${k} for ${escape(p.short)}">${icon(k)}${k}</a>`).join('')}</div>`;
const sheet = (p) => `<a class="sheet" href="${escape(p.pdf)}" aria-label="${escape(p.short)} ${p.documentLabel === 'PDF' ? 'PDF' : 'on IEEE Xplore'}"><span class="sheet__pg${p.page ? '' : ' sheet__pg--type'}">${p.page
  ? `<img src="${p.page}" alt="" loading="lazy" decoding="async" width="1000" height="1295">`
  : `<span class="sheet__in"><small>${p.venue} ${p.year}</small><b>${p.title}</b><span>${p.authors}</span><span class="sheet__summary">${p.summary || p.blurb}</span></span>`}<span class="sheet__tag">${p.documentLabel}</span></span></a>`;
const svg = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const arrow = svg('<path d="M4 12h16m-7-7 7 7-7 7"/>');
const caption = p => `
              <div class="caption">
                <div><div class="kicker">${p.venue} ${p.year}<span>${p.topic}</span></div>
                  <h3>${escape(p.full)}</h3>
                  <p class="authors">${p.authors}</p></div>
                ${sheet(p)}
              </div>
              ${acts(p)}`;

const overviewButton = `<button type="button" class="overview-toggle" aria-expanded="false" aria-controls="research-overview">
  Research overview <span aria-hidden="true">Expand</span>${svg('<path d="M5 12h14M12 5v14"/>')}
</button>`;
const main = `  <header class="top">
    <img class="me" src="${S.photo}" alt="Portrait of ${S.name}" width="88" height="88" fetchpriority="high">
    <div class="identity"><h1>${S.name}</h1><p>${S.role} · ${S.place}</p></div>
    <div class="meta">
      <span class="time">${svg('<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>')}<span id="clock"></span></span>
      <button class="theme" type="button" aria-label="Toggle dark mode"></button>
    </div>
    <nav class="links" aria-label="Profiles and contact">
      ${S.links.map(({card, href, k}) => `<a href="${escape(href)}" data-card="${card}" aria-label="${card === 'cv' ? 'CV (PDF)' : k}">${card === 'x' ? 'X' : k}${card === 'cv' ? '<small>PDF</small>' : ''}</a>`).join('')}
      <a data-card="mail">Email</a>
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
    <h2 id="publications">Papers</h2>
    <div class="margin-note">
      ${overviewButton}
      <div class="hint" aria-hidden="true">${arrow}<span>Hover to preview a paper</span></div>
    </div>
    <div id="papers">
      ${S.pubs.map(p => `<div class="item" id="paper-${p.id}">
          <a class="row" href="${escape(p.href)}" aria-label="${escape(p.full.startsWith(p.short) ? p.full : p.short + ' · ' + p.full)} (${p.venue} ${p.year})">
            <span class="paper-name"><b>${p.short}</b><span>${p.blurb}</span></span>
            <span class="venue${p.star ? ' star' : ''}">${p.venue} ${p.year}</span>
            <span class="direction">${arrow}</span>
          </a>
          <div class="inline" id="detail-${p.id}">
            <div class="inline-figure"></div>
            <div class="details">${caption(p)}</div>
          </div>
        </div>`).join('\n      ')}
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

const url = 'https://edsonroteia.github.io/';
const portrait = new URL(S.photo, url).href;
const title = S.name + ' | Multimodal Learning and Audio-Visual Reasoning';
const description = S.name + ' is a PhD student at the ' + S.place +
  ' studying audio-visual reasoning, multimodal language models and test-time adaptation.';
const profile = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': url + '#profile',
  url, name: title, description,
  isPartOf: { '@type': 'WebSite', '@id': url + '#website', name: S.name, url },
  mainEntity: {
    '@type': 'Person', '@id': url + '#person',
    name: S.name, url, image: portrait, jobTitle: S.role,
    affiliation: { '@type': 'CollegeOrUniversity', name: S.place, url: S.cards.tuebingen.href },
    alumniOf: { '@type': 'CollegeOrUniversity', name: S.cards.ufmg.name, url: S.cards.ufmg.href },
    sameAs: S.links.filter(link => link.card !== 'cv').map(link => link.href),
    knowsAbout: ['Multimodal learning', 'Audio-visual reasoning', 'Multimodal large language models',
      'Self-supervised learning', 'Test-time adaptation', 'Audio-visual representation learning']
  },
  mentions: S.pubs.map(p => ({ '@type': 'ScholarlyArticle', name: p.full, url: p.href }))
};
const metadata = `<title>${escape(title)}</title>
<meta name="author" content="${escape(S.name)}">
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${escape(S.name)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${portrait}">
<meta property="og:image:width" content="640">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="Portrait of ${escape(S.name)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:creator" content="@edsonroteia">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${portrait}">
<meta name="twitter:image:alt" content="Portrait of ${escape(S.name)}">
<script type="application/ld+json">
${JSON.stringify(profile, null, 2).replaceAll('<', '\\u003c')}
</script>`;

const file = path.resolve(__dirname, '../index.html');
const original = fs.readFileSync(file, 'utf8');
let html = original;
for (const [section, content] of [['metadata', metadata], ['profile', main]]) {
  const pattern = new RegExp(`(<!-- begin ${section} -->).+?( *<!-- end ${section} -->)`, 's');
  if (!pattern.test(html)) throw new Error('Missing markers for ' + section);
  html = html.replace(pattern, (_, start, end) => start + '\n' + content.trimEnd() + '\n' + end);
}
if (process.argv.includes('--check')) {
  if (html !== original) throw new Error('Stale index.html. Run node scripts/render-home.cjs');
} else if (html !== original) {
  fs.writeFileSync(file, html);
}
