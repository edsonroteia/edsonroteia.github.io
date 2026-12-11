// Page interactions: sticky header state, scroll progress and section spy,
// scroll reveals, the research trajectory explorer, and publication filters.
// Everything is progressive: without JS the page shows all content statically.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var head = document.querySelector('.running-head');
  var bar = document.querySelector('.running-head__progress');

  /* ── header: scrolled state + reading progress ── */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (head) head.classList.toggle('is-scrolled', y > 8);
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── section spy ── */
  var links = {};
  document.querySelectorAll('.running-head nav a').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  var spy = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id === 'service' ? 'research' : e.target.id;
        Object.keys(links).forEach(function (k) {
          if (k === id) links[k].setAttribute('aria-current', 'true');
          else links[k].removeAttribute('aria-current');
        });
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  ['about', 'news', 'research', 'service', 'publications'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  /* ── reveal on scroll ── */
  var reveal = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          reveal.unobserve(e.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px' }
  );
  document.querySelectorAll('.reveal').forEach(function (el) {
    reveal.observe(el);
  });

  /* ── publication filters ── */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  var papers = Array.prototype.slice.call(document.querySelectorAll('.publication[data-topic]'));
  function filter(name) {
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.dataset.filter === name ? 'true' : 'false');
    });
    papers.forEach(function (p) {
      var show =
        name === 'all' ||
        (name === 'highlight' ? p.classList.contains('publication-highlight') : p.dataset.topic === name);
      if (show && p.hidden) {
        p.hidden = false;
        p.classList.remove('pop');
        void p.offsetWidth; // restart the entrance animation
        p.classList.add('pop');
      } else if (!show) {
        p.hidden = true;
      }
    });
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      filter(c.dataset.filter);
    });
  });

  /* ── research trajectory explorer ── */
  var traj = document.querySelector('[data-trajectory]');
  if (traj) {
    var steps = Array.prototype.slice.call(traj.querySelectorAll('.step'));
    var scene = traj.querySelector('[data-scene]');
    var cap = {
      n: traj.querySelector('.trajectory__n'),
      title: traj.querySelector('.trajectory__title'),
      meta: traj.querySelector('.trajectory__meta'),
      link: traj.querySelector('.trajectory__papers'),
    };
    var current = 0;
    var userTook = false;
    var stage = traj.querySelector('.trajectory__stage');

    var activate = function (i) {
      current = i;
      var s = steps[i];
      steps.forEach(function (b, j) {
        b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
      });
      traj.classList.add('has-focus');
      if (scene && scene.dataset.scene !== s.dataset.step) scene.dataset.scene = s.dataset.step;
      cap.n.textContent = s.dataset.n + ' / ' + steps.length;
      cap.title.textContent = s.dataset.title;
      cap.meta.textContent = s.dataset.meta;
      cap.link.hidden = !s.dataset.topic;
      cap.link.dataset.topic = s.dataset.topic || '';
      if (stage) {
        stage.classList.remove('swap');
        void stage.offsetWidth;
        stage.classList.add('swap');
      }
    };

    steps.forEach(function (b, i) {
      var take = function () {
        userTook = true;
        activate(i);
      };
      b.addEventListener('click', take);
      b.addEventListener('mouseenter', take);
      b.addEventListener('focus', take);
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        steps[(i + d + steps.length) % steps.length].focus();
      });
    });

    cap.link.addEventListener('click', function () {
      if (cap.link.dataset.topic) filter(cap.link.dataset.topic);
    });

    // Gentle autoplay through the steps while the section is on screen,
    // until the visitor takes over.
    var visible = false;
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }).observe(traj);
    setInterval(function () {
      if (userTook || !visible || reduce.matches || document.hidden) return;
      activate((current + 1) % steps.length);
    }, 6500);

    activate(0);
  }
})();
