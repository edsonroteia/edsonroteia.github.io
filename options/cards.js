/* Hover cards. Point at a person, a place, an event or one of the profile links in the header
 * and a small card appears. Links carry data-card="<key>" (see SITE.cards). One card element is reused.
 * Mouse: opens after a short pause, stays while you move into it.
 * Keyboard: opens on focus, Esc closes. Touch: first tap opens, second tap follows the link.
 *
 * Profile cards (cv, scholar, github, x, bsky, mail) render from window.PROFILES, a snapshot
 * written by scripts/update-profiles.py. GitHub and Bluesky are also fetched live when their card
 * first opens (cached for the session); the snapshot covers rate limits and failures.
 * Google Scholar and X can't be read from a browser, so those stay on the snapshot. */
window.HoverCards = function () {
  const C = SITE.cards, P = window.PROFILES || {};
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const el = document.createElement('div');
  el.className = 'hc';
  el.setAttribute('role', 'tooltip');
  el.id = 'hovercard';
  document.body.appendChild(el);

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (n) => (n >= 10000 ? (n / 1000).toFixed(0) + 'k' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n));
  const month = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en', { month: 'short', year: 'numeric' });
  const day = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' });
  const initials = (n) => n.replace(/^University of /, '').split(/\s+/).filter((w) => /^[A-ZÀ-Ý]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
  const me = `<img class="hc__mark hc__mark--photo" src="${SITE.photo}" alt="" width="40" height="40">`;
  const glyph = (c) => {
    if (c.photo) return `<img class="hc__mark hc__mark--photo" src="${c.photo}" alt="" width="40" height="40">`;
    if (c.kind === 'event') return `<span class="hc__mark hc__mark--event"><small>${c.date[0]}</small>${c.date[1]}</span>`;
    return `<span class="hc__mark hc__mark--${c.kind}">${initials(c.name)}</span>`;
  };
  Object.values(C).forEach((c) => { if (c.photo) new Image().src = c.photo; });
  new Image().src = SITE.photo;

  const bar = (s) => `<div class="hc__bar"><i></i><i></i><i></i><span>${s}</span></div>`;
  const foot = (tag, href, label, extra = '') => `<div class="hc__foot"><span class="hc__tag">${tag}</span><span class="hc__go">${extra}<a href="${href}">${label}</a></span></div>`;

  /* ── live data (GitHub, Bluesky) ── */
  const live = {};
  const cached = (k) => { try { return JSON.parse(sessionStorage.getItem('nl-live-' + k)); } catch (e) { return null; } };
  const store = (k, v) => { try { sessionStorage.setItem('nl-live-' + k, JSON.stringify(v)); } catch (e) {} };
  const getJSON = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const FETCH = {
    github: async () => {
      const login = P.github?.login || 'edsonroteia', keep = SITE.repos;
      const [u, rs] = await Promise.all([getJSON(`https://api.github.com/users/${login}`), getJSON(`https://api.github.com/users/${login}/repos?per_page=100&type=owner`)]);
      const top = rs.filter((r) => keep.includes(r.name))
        .sort((a, b) => b.stargazers_count - a.stargazers_count || keep.indexOf(a.name) - keep.indexOf(b.name))
        .map((r) => ({ name: r.name, description: r.description, stars: r.stargazers_count, language: r.language, url: r.html_url }));
      return { login: u.login, followers: u.followers, repos: u.public_repos, top };
    },
    bsky: async () => {
      const h = P.bsky?.handle || 'edsonroteia.bsky.social', base = 'https://public.api.bsky.app/xrpc/';
      const [p, f] = await Promise.all([getJSON(`${base}app.bsky.actor.getProfile?actor=${h}`), getJSON(`${base}app.bsky.feed.getAuthorFeed?actor=${h}&limit=10&filter=posts_no_replies`)]);
      const it = (f.feed || []).find((x) => !x.reason && x.post.author.did === p.did);
      const latest = it && { text: it.post.record.text || '', date: (it.post.record.createdAt || '').slice(0, 10), likes: it.post.likeCount || 0, reposts: it.post.repostCount || 0,
        url: `https://bsky.app/profile/${h}/post/${it.post.uri.split('/').pop()}` };
      return { handle: h, followers: p.followersCount || 0, follows: p.followsCount || 0, posts: p.postsCount || 0, banner: p.banner || null, latest };
    },
  };
  const data = (k) => live[k] || cached(k) || P[k];
  const isLive = (k) => !!(live[k] || cached(k));
  const pending = {};
  const refresh = (k) => {
    if (!FETCH[k] || live[k] || cached(k) || pending[k]) return;
    pending[k] = FETCH[k]().then((v) => { live[k] = v; store(k, v); if (cur && C[curKey]?.kind === k) { el.innerHTML = render(curKey); place(cur); } }).catch(() => {});
  };

  /* ── renderers ── */
  const LANG = { Python: '#3572A5', HTML: '#e34c26', JavaScript: '#f1e05a', TypeScript: '#3178c6', 'Jupyter Notebook': '#DA5B0B' };
  const sentence = (t) => t.replace(/\bllms\b/gi, 'LLMs').replace(/\bllm\b/gi, 'LLM');
  const scholarTitle = (t) => {
    const k = (s) => s.toLowerCase().replace(/[^a-z]/g, '').slice(0, 30);
    const p = SITE.pubs.find((q) => k(q.full) === k(t) || k(q.title) === k(t));
    return p ? p.full : sentence(t);
  };
  const venue = (v) => {
    if (/arxiv/i.test(v)) return 'arXiv';
    const a = v.match(/\(([A-Z]{3,6})\b/);
    if (a) return a[1];
    if (/European Conference on Computer Vision/.test(v)) return 'ECCV';
    return v.split(',')[0].replace(/\s*…$/, '');
  };

  const R = {
    cv: (c) => `${bar(c.domain)}
      <div class="hc__body">
        <div class="hc__cv">
          <a class="sheet" href="${c.href}"><img src="${c.page}" alt="First page of the CV" width="100" height="129"></a>
          <div>
            <b class="hc__title">Curriculum vitae</b>
            <span class="hc__sub">Updated ${month(c.updated)} · ${c.pages} pages</span>
            <ul class="hc__list">${SITE.roles.slice(0, 4).map((r) => `<li><b>${r.org}</b> ${r.what.split(',')[0]}</li>`).join('')}</ul>
          </div>
        </div>
        ${foot('PDF', c.href, 'Open ↗', `<a href="${c.href}" download>Download</a>`)}
      </div>`,

    scholar: (c) => {
      const s = data('scholar');
      if (!s) return R.fallback(c);
      const max = Math.max(...s.years.map((y) => y[1]));
      return `${bar(c.domain)}
      <div class="hc__body">
        <div class="hc__head">${me}<div><b>${SITE.name}</b><span>${SITE.place} · Google Scholar</span></div></div>
        <div class="hc__stats">
          <div><b>${num(s.citations)}</b><span>Citations</span></div>
          <div><b>${s.h}</b><span>h-index</span></div>
          <div><b>${s.i10}</b><span>i10-index</span></div>
        </div>
        <div class="hc__spark" aria-label="Citations per year">${s.years.map(([y, n], i) =>
          `<i style="--h:${Math.max(3, (n / max) * 100).toFixed(1)}%"${i === s.years.length - 1 ? ' class="now"' : ''} title="${y}: ${n}"><em>${n}</em><small>${String(y).slice(2)}</small></i>`).join('')}
        </div>
        <div class="hc__cap"><span>Recent</span><span>Cited by</span></div>
        <ol class="hc__pubs">${s.papers.slice(0, 3).map((p) => `<li><a href="${p.href}"><b>${esc(scholarTitle(p.title))}</b><span>${esc(venue(p.venue))} ${p.year ?? ''}</span></a><em>${p.cites || '–'}</em></li>`).join('')}</ol>
        ${foot('Snapshot · ' + month(P.updated), c.href, 'Open profile ↗')}
      </div>`;
    },

    github: (c) => {
      const g = data('github');
      if (!g) return R.fallback(c);
      const desc = (r) => r.description || SITE.pubs.find((p) => p.short.toLowerCase().replace(/[^a-z]/g, '') === r.name.toLowerCase().replace(/[^a-z]/g, ''))?.title || '';
      return `${bar(c.domain)}
      <div class="hc__body">
        <div class="hc__head">${me}<div><b>${g.login}</b><span>${num(g.followers)} followers · ${g.repos} repositories</span></div></div>
        <ul class="hc__repos">${g.top.slice(0, 3).map((r) => `<li><a href="${r.url}">
          <span class="hc__rn"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.71 1.71.75.75 0 0 1-1.07 1.05A2.5 2.5 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.71A2.5 2.5 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.09a.25.25 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z"/></svg>${esc(r.name)}</span>
          <span class="hc__rd">${esc(desc(r))}</span>
          <span class="hc__rm">${r.language ? `<span><i style="background:${LANG[r.language] || 'var(--mute)'}"></i>${r.language}</span>` : ''}<span>★ ${r.stars}</span></span>
        </a></li>`).join('')}</ul>
        ${foot(isLive('github') ? '<i class="dot"></i>Live' : 'Snapshot · ' + month(P.updated), c.href, 'View profile ↗')}
      </div>`;
    },

    bsky: (c) => {
      const b = data('bsky');
      if (!b) return R.fallback(c);
      return `<div class="hc__banner hc__banner--bsky"${b.banner ? ` style="background-image:url('${b.banner}')"` : ''}>
          ${b.banner ? '' : '<svg viewBox="0 0 600 530" aria-hidden="true"><path d="M135.7 44.3C202.5 94.5 274.3 196.2 300.6 250.5c26.4-54.3 98.2-156 165-206.2C513.9 8 592 -19.8 592 69.2c0 17.8-10.2 149.4-16.2 170.8-20.8 74.2-96.6 93.1-164 81.7 117.8 20 147.8 86.4 83.1 152.8-122.9 126.1-176.7-31.6-190.5-72-2.5-7.4-3.7-10.9-3.7-7.9 0-3-1.2.5-3.7 7.9-13.8 40.4-67.6 198.1-190.5 72-64.7-66.4-34.7-132.8 83.1-152.8-67.4 11.4-143.2-7.5-164-81.7C10.2 218.6 0 87 0 69.2 0-19.8 78.1 8 135.7 44.3Z"/></svg>'}
        </div>
        <div class="hc__body hc__body--banner">
          <img class="hc__avatar" src="${SITE.photo}" alt="" width="56" height="56">
          <b class="hc__title">${SITE.name}</b><span class="hc__sub">@${b.handle}</span>
          <div class="hc__inline"><span><b>${num(b.followers)}</b> followers</span><span><b>${num(b.follows)}</b> following</span><span><b>${num(b.posts)}</b> posts</span></div>
          ${b.latest ? `<a class="hc__post" href="${b.latest.url}"><span class="hc__cap"><span>Latest post</span><span>${day(b.latest.date)}</span></span><p>${esc(b.latest.text)}</p><span class="hc__sub">♥ ${b.latest.likes} · ↻ ${b.latest.reposts}</span></a>` : ''}
          ${foot(isLive('bsky') ? '<i class="dot"></i>Live' : 'Snapshot · ' + month(P.updated), c.href, 'Follow ↗')}
        </div>`;
    },

    x: (c) => `<div class="hc__banner hc__banner--x"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12Z"/></svg></div>
        <div class="hc__body hc__body--banner">
          <img class="hc__avatar" src="${SITE.photo}" alt="" width="56" height="56">
          <b class="hc__title">${SITE.name}</b><span class="hc__sub">@${c.handle}</span>
          <p>${c.about}</p>
          ${foot('X', c.href, 'Follow ↗')}
        </div>`,

    // LinkedIn can't be read without signing in, so this card is built from the site's own data
    linkedin: (c) => `<div class="hc__banner hc__banner--in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg></div>
        <div class="hc__body hc__body--banner">
          <img class="hc__avatar hc__avatar--sq" src="${SITE.photo}" alt="" width="56" height="56">
          <b class="hc__title">${SITE.name}</b><span class="hc__sub">${SITE.role}, ${SITE.place}</span>
          <div class="hc__cap hc__cap--gap"><span>Experience</span></div>
          <ul class="hc__exp">${SITE.roles.slice(0, 3).map((r) => `<li><span class="hc__org">${initials(r.org) || r.org[0]}</span><div><b>${r.org}</b><span>${r.what}</span></div><em>${r.when}</em></li>`).join('')}</ul>
          ${foot('LinkedIn', c.href, 'Connect ↗')}
        </div>`,

    mail: (c) => `${bar('mail')}
      <div class="hc__body">
        <div class="hc__head">${me}<div><b>${SITE.name}</b><span class="hc__addr">${SITE.email()}</span></div></div>
        <div class="hc__btns"><button type="button" class="hc__copy">Copy address</button><a class="primary" href="mailto:${SITE.email()}">Write ↗</a></div>
      </div>`,

    fallback: (c) => `${bar(c.domain)}<div class="hc__body"><div class="hc__head">${me}<div><b>${SITE.name}</b><span>${c.domain}</span></div></div>${foot('Profile', c.href, 'Open ↗')}</div>`,
  };
  const PROFILE = Object.keys(R);
  const render = (k) => {
    const c = C[k];
    if (PROFILE.includes(c.kind)) return R[c.kind](c);
    return `${bar(c.domain)}
    <div class="hc__body">
      <div class="hc__head">${glyph(c)}<div><b>${c.name}</b><span>${c.role}</span></div></div>
      <p>${c.about}</p>
      ${foot(c.tag, c.href, 'Visit ↗')}
    </div>`;
  };

  let cur = null, curKey = null, openT = 0, closeT = 0;
  const place = (a) => {
    if (!a) return;
    const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    const x = Math.round(Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12));
    let y = Math.round(r.bottom + 10), below = true;
    if (y + h > innerHeight - 12 && r.top - h - 10 > 12) { y = Math.round(r.top - h - 10); below = false; }
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.setProperty('--ox', (r.left + r.width / 2 - x) + 'px');
    el.classList.toggle('above', !below);
  };
  const open = (a) => {
    clearTimeout(closeT);
    const k = a.dataset.card, c = C[k];
    if (!c) return;
    if (cur !== a) {
      cur?.removeAttribute('aria-describedby');
      cur = a; curKey = k;
      el.className = 'hc' + (PROFILE.includes(c.kind) ? ' hc--' + c.kind : '');
      el.innerHTML = render(k);
      a.setAttribute('aria-describedby', 'hovercard');
      void el.offsetWidth;
      refresh(c.kind);
    }
    place(a);
    el.classList.add('on');
  };
  const close = (now) => {
    clearTimeout(openT);
    clearTimeout(closeT);
    closeT = setTimeout(() => { el.classList.remove('on'); cur?.removeAttribute('aria-describedby'); cur = null; curKey = null; }, now ? 0 : 160);
  };

  document.querySelectorAll('[data-card]').forEach((a) => {
    a.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(openT);
      clearTimeout(closeT);
      // start the live fetch while the pointer settles, so the card opens with fresh numbers
      const k = C[a.dataset.card]?.kind;
      if (k) refresh(k);
      openT = setTimeout(() => open(a), el.classList.contains('on') ? 0 : 220);
    });
    a.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') close(); });
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) open(a); });
    a.addEventListener('blur', () => close());
    a.addEventListener('click', (e) => {
      if (fine.matches) return;
      if (cur !== a || !el.classList.contains('on')) { e.preventDefault(); open(a); }
    });
  });
  el.addEventListener('pointerenter', () => clearTimeout(closeT));
  el.addEventListener('pointerleave', () => close());
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.hc__copy');
    if (!b) return;
    navigator.clipboard?.writeText(SITE.email()).then(() => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy address'; }, 1600); });
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(true); });
  addEventListener('scroll', () => { if (cur && el.classList.contains('on')) { if (fine.matches) close(true); else place(cur); } }, { passive: true });
  document.addEventListener('pointerdown', (e) => { if (cur && !el.contains(e.target) && !cur.contains(e.target)) close(true); });

  // ?card=<key> opens a card on load (for screenshots)
  const q = new URLSearchParams(location.search).get('card');
  if (q) setTimeout(() => { const a = document.querySelector(`[data-card="${q}"]`); if (a) open(a); }, 200);
};
