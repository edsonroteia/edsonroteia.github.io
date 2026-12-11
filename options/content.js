/* Shared content for the design options. Everything here is already public on the
 * current site; nothing unpublished belongs in this file. */
window.SITE = {
  name: 'Edson Araujo',
  first: 'Edson',
  role: 'PhD Student',
  place: 'University of Tübingen',
  city: 'Tübingen',
  tz: 'Europe/Berlin',
  tagline: 'Teaching models to reason jointly over what they see and what they hear.',
  bio:
    'I’m a PhD student at the <a href="https://uni-tuebingen.de/" data-card="tuebingen">University of Tübingen</a>, working with ' +
    '<a href="https://hildekuehne.github.io/" data-card="hilde">Hilde Kuehne</a> and co-advised by ' +
    '<a href="https://www.csail.mit.edu/person/jim-glass" data-card="glass">Jim Glass</a> at MIT CSAIL, as part of the ' +
    '<a href="https://sightandsound.csail.mit.edu/" data-card="sightsound">MIT-IBM Sight and Sound</a> project. ' +
    'I work on audio-visual reasoning, multimodal LLMs and test-time adaptation.',
  bioShort:
    'PhD student at Tübingen with Hilde Kuehne and Jim Glass (MIT CSAIL). I work on audio-visual reasoning, multimodal LLMs and test-time adaptation.',
  before:
    'Before this I did my Master’s at <a href="https://ufmg.br/" data-card="ufmg">UFMG</a> with ' +
    '<a href="https://homepages.dcc.ufmg.br/~erickson/" data-card="erickson">Erickson Nascimento</a>, on video summarization.',
  now: { text: 'Research Scientist Intern at Meta, RL Audio team', href: 'https://about.meta.com/' },
  photo: '../images/profile_pic_bright.jpeg',
  links: [
    { k: 'CV', card: 'cv', href: '../data/Edson_CV.pdf', handle: 'PDF' },
    { k: 'Scholar', card: 'scholar', href: 'https://scholar.google.com/citations?hl=en&user=tHOHQ7IAAAAJ', handle: 'Google Scholar' },
    { k: 'GitHub', card: 'github', href: 'https://github.com/edsonroteia/', handle: '@edsonroteia' },
    { k: 'LinkedIn', card: 'linkedin', href: 'https://www.linkedin.com/in/edsonroteia/', handle: 'in/edsonroteia' },
    { k: 'Twitter', card: 'x', href: 'https://twitter.com/edsonroteia', handle: '@edsonroteia' },
    { k: 'Bluesky', card: 'bsky', href: 'https://bsky.app/profile/edsonroteia.bsky.social', handle: '@edsonroteia.bsky.social' },
  ],
  // Assembled at runtime, as on the live site.
  email: () => ['edson', 'araujo.info'].join('@'),

  roles: [
    { card: 'meta', org: 'Meta', what: 'Research Scientist Intern, RL Audio', when: '2026', href: 'https://about.meta.com/', now: true },
    { card: 'tuebingen', org: 'University of Tübingen', what: 'PhD, with Hilde Kuehne', when: '2023 – now', href: 'https://uni-tuebingen.de/' },
    { card: 'sightsound', org: 'MIT-IBM Sight and Sound', what: 'Collaborator, with Jim Glass', when: '2023 – now', href: 'https://sightandsound.csail.mit.edu/' },
    { card: 'ufmg', org: 'UFMG', what: 'M.Sc. Computer Science', when: '– 2023', href: 'https://ufmg.br/' },
    { org: 'UC Berkeley', what: 'Research visit, with Ruzena Bajcsy', when: 'B.Sc.', href: 'https://ieeexplore.ieee.org/document/8967520' },
  ],

  news: [
    { d: '06.2026', t: 'Started as a Research Scientist Intern at <a href="https://about.meta.com/">Meta</a>, RL Audio team.' },
    { d: '05.2026', t: 'Accepted to the <a href="https://cvpr.thecvf.com/Conferences/2026/CallForDoctoralConsortium" data-card="cvprdc">CVPR 2026 Doctoral Consortium</a>.' },
    { d: '04.2026', t: 'Recognized as a Top 200 reviewer at <a href="https://iclr.cc/">ICLR 2026</a>.' },
    { d: '12.2025', t: 'Organizing the fifth <a href="https://mmfm-workshop.github.io/" data-card="mmfm">What is Next in Multimodal Foundation Models?</a> workshop at CVPR 2026.' },
    { d: '08.2025', t: 'Omni-R1 accepted to <a href="https://2025.ieeeasru.org/">ASRU 2025</a>, shortlisted for Best Student Paper.' },
    { d: '02.2025', t: 'CAV-MAE Sync accepted to CVPR 2025.' },
    { d: '10.2023', t: 'Started my PhD with <a href="https://hildekuehne.github.io/">Hilde Kuehne</a>.' },
  ],

  // scene: the line-art drawing that appears on hover (names from js/scenes.js)
  pubs: [
    {
      id: 'avrt', short: 'AVRT', year: 2026, venue: 'arXiv', star: true, topic: 'Reasoning', scene: 'reason', img: '../images/avrt.webp',
      title: 'Audio-Visual Reasoning Transfer through Single-Modality Teachers',
      blurb: 'Merging reasoning from single-modality teachers',
      authors: '<b>Edson Araujo</b>, Saurabhchand Bhati, M. Jehanzeb Mirza, Brian Kingsbury, Samuel Thomas, Rogerio Feris, James R. Glass, Hilde Kuehne',
      href: 'https://edsonroteia.github.io/AVRT/',
      links: [['Project', 'https://edsonroteia.github.io/AVRT/'], ['arXiv', 'https://arxiv.org/abs/2604.16617'], ['BibTeX', '../data/avrt.bib']],
    },
    {
      id: 'ttavid', short: 'TTA-Vid', year: 2026, venue: 'arXiv', star: true, topic: 'Reasoning', scene: 'video', img: '../images/ttavid.webp',
      title: 'Generalized Test-Time Adaptation for Video Reasoning',
      blurb: 'Video reasoning that adapts at test time',
      authors: 'Soumya Shamarao Jahagirdar*, <b>Edson Araujo</b>*, Anna Kukleva, M. Jehanzeb Mirza, Saurabhchand Bhati, Samuel Thomas, Brian Kingsbury, Rogerio Feris, James R. Glass, Hilde Kuehne',
      href: 'https://edsonroteia.github.io/tta-vid/',
      links: [['Project', 'https://edsonroteia.github.io/tta-vid/'], ['arXiv', 'https://arxiv.org/abs/2604.00696'], ['BibTeX', '../data/ttavid.bib']],
    },
    {
      id: 'omnir1', short: 'Omni-R1', year: 2025, venue: 'ASRU', star: false, topic: 'Reasoning', scene: 'reason', img: '../images/Omni-R1.webp',
      title: 'Do You Really Need Audio to Fine-Tune Your Audio LLM?',
      blurb: 'GRPO for audio LLMs, with a text-only twist',
      authors: 'Andrew Rouditchenko, Saurabhchand Bhati, <b>Edson Araujo</b>, Samuel Thomas, Hilde Kuehne, Rogerio Feris, James Glass',
      href: 'https://arxiv.org/abs/2505.09439',
      links: [['arXiv', 'https://arxiv.org/abs/2505.09439'], ['BibTeX', '../data/omnir1.bib']],
    },
    {
      id: 'cavmae', short: 'CAV-MAE Sync', year: 2025, venue: 'CVPR', star: true, topic: 'Representations', scene: 'shared', img: '../images/cavmaesync-removebg-preview.webp',
      title: 'Improving Contrastive Audio-Visual Mask Autoencoders via Fine-Grained Alignment',
      blurb: 'Aligning sound and vision at a fine temporal scale',
      authors: '<b>Edson Araujo</b>, Andrew Rouditchenko, Yuan Gong, Saurabhchand Bhati, Samuel Thomas, Brian Kingsbury, Leonid Karlinsky, Rogerio Feris, James R. Glass, Hilde Kuehne',
      href: 'https://edsonroteia.github.io/cav-mae-sync/',
      links: [['Project', 'https://edsonroteia.github.io/cav-mae-sync/'], ['Code', 'https://github.com/edsonroteia/cav-mae-sync'], ['arXiv', 'https://arxiv.org/abs/2505.01237'], ['BibTeX', '../data/cavmaesync.bib']],
    },
    {
      id: 'tpami', short: 'Text-Driven Acceleration', year: 2023, venue: 'TPAMI', star: false, topic: 'Summarization', scene: 'summ', img: '../images/vdan+.webp',
      title: 'Text-Driven Video Acceleration: A Weakly-Supervised Reinforcement Learning Method',
      blurb: 'Text-guided video fast-forwarding',
      authors: 'Washington Ramos, Michel Silva, <b>Edson Araujo</b>, Victor Moura, Keller Oliveira, Leandro Soriano Marcolino',
      href: 'https://www.verlab.dcc.ufmg.br/semantic-hyperlapse/tpami2023',
      links: [['Project', 'https://www.verlab.dcc.ufmg.br/semantic-hyperlapse/tpami2023'], ['Code', 'https://github.com/verlab/TextDrivenVideoAcceleration_TPAMI_2022'], ['arXiv', 'https://arxiv.org/abs/2203.15778'], ['BibTeX', '../data/tpami2023.bib']],
    },
    {
      id: 'cvpr20', short: 'Straight to the Point', year: 2020, venue: 'CVPR', star: false, topic: 'Summarization', scene: 'summ', img: '../images/vdan.webp',
      title: 'Fast-Forwarding Videos via Reinforcement Learning Using Textual Data',
      blurb: 'RL that skips what the text doesn’t need',
      authors: 'Washington Ramos, Michel Silva, <b>Edson Araujo</b>, Leandro Soriano Marcolino, Erickson Nascimento',
      href: 'https://www.verlab.dcc.ufmg.br/semantic-hyperlapse/cvpr2020',
      links: [['Project', 'https://www.verlab.dcc.ufmg.br/semantic-hyperlapse/cvpr2020'], ['Code', 'https://github.com/verlab/StraightToThePoint_CVPR_2020'], ['arXiv', 'http://arxiv.org/abs/2003.14229'], ['BibTeX', '../data/cvpr2020.bib']],
    },
    {
      id: 'wacv20', short: 'Personalized Fast-Forward', year: 2020, venue: 'WACV', star: false, topic: 'Summarization', scene: 'skim', img: '../images/wacv2020.webp',
      title: 'Personalizing Fast-Forward Videos Based on Visual and Textual Features from Social Network',
      blurb: 'Skimming first-person video by your interests',
      authors: 'Washington Ramos, Michel Silva, <b>Edson Araujo</b>, Alan Neves, Erickson Nascimento',
      href: 'https://www.verlab.dcc.ufmg.br/semantic-hyperlapse/',
      links: [['Project', 'https://www.verlab.dcc.ufmg.br/semantic-hyperlapse/'], ['arXiv', 'https://arxiv.org/abs/1912.12655'], ['BibTeX', '../data/wacv2020.bib']],
    },
    {
      id: 'iros19', short: 'Auditory Annoyance', year: 2019, venue: 'IROS', star: false, topic: 'Driving', scene: 'drive', img: '../images/iros.webp',
      title: 'On Modeling the Effects of Auditory Annoyance on Driving Style and Passenger Comfort',
      blurb: 'Reading driver annoyance from how a car moves',
      authors: '<b>Edson Araujo</b>, Michal Gregor, Isabella Huang, Erickson R. Nascimento, Ruzena Bajcsy',
      href: 'https://ieeexplore.ieee.org/document/8967520',
      links: [['Paper', 'https://ieeexplore.ieee.org/document/8967520'], ['BibTeX', '../data/iros2019.bib']],
    },
  ],

  service: [
    { role: 'Organizer', t: '<a href="https://mmfm-workshop.github.io/" data-card="mmfm">What is Next in Multimodal Foundation Models?</a> CVPR 2026 workshop' },
    { role: 'Reviewer', t: 'CVPR, ICLR (Top 200 reviewer, 2026)' },
  ],

  // The research path, oldest first. Scenes are the same drawings as the papers.
  path: [
    { n: 1, scene: 'skim', title: 'Skim the boring parts', meta: 'WACV & CVPR 2020 · TPAMI 2023', era: 'B.Sc. · UFMG' },
    { n: 2, scene: 'drive', title: 'Sound and the driver', meta: 'UC Berkeley · IROS 2019', era: 'B.Sc. · UFMG' },
    { n: 3, scene: 'summ', title: 'Let the audio pick the summary', meta: 'M.Sc. thesis · UFMG 2023', era: 'M.Sc. · UFMG' },
    { n: 4, scene: 'shared', title: 'A shared audio-visual space', meta: 'CAV-MAE Sync · CVPR 2025', era: 'PhD · Tübingen' },
    { n: 5, scene: 'reason', title: 'Reasoning across modalities', meta: 'Omni-R1 · AVRT', era: 'PhD · Tübingen' },
    { n: 6, scene: 'video', title: 'Adapting at test time', meta: 'TTA-Vid · 2026', era: 'PhD · Tübingen' },
  ],
};

// Hover cards for the people and places linked from the page: a miniature of each
// homepage, written from what those pages say (fetched Dec 2026). kind: person | place
SITE.cards = {
  hilde: {
    kind: 'person', photo: '../images/people/hilde.webp', name: 'Hilde Kuehne', domain: 'hildekuehne.github.io', href: 'https://hildekuehne.github.io/',
    role: 'CVML Group, Tübingen AI Center, University of Tübingen · MIT-IBM Watson AI Lab',
    about: 'Leads the Computer Vision and Machine Learning group. Recent work on video LLMs, vision-language models and multimodal learning.',
    tag: 'PhD advisor',
  },
  glass: {
    kind: 'person', photo: '../images/people/glass.webp', name: 'Jim Glass', domain: 'csail.mit.edu', href: 'https://www.csail.mit.edu/person/jim-glass',
    role: 'Senior Research Scientist, MIT CSAIL',
    about: 'Leads the Spoken Language Systems Group. Works on self-supervised speech and language learning and cross-modal learning between audio, speech and vision.',
    tag: 'PhD co-advisor',
  },
  erickson: {
    kind: 'person', photo: '../images/people/erickson.webp', name: 'Erickson R. Nascimento', domain: 'homepages.dcc.ufmg.br', href: 'https://homepages.dcc.ufmg.br/~erickson/',
    role: 'Department of Computer Science, UFMG, Brazil',
    about: 'Member of the Computer Vision and Robotics group (VeRLab). Works on local features, image matching and video understanding.',
    tag: 'M.Sc. advisor',
  },
  sightsound: {
    kind: 'place', name: 'Sight and Sound', domain: 'sightandsound.csail.mit.edu', href: 'https://sightandsound.csail.mit.edu/',
    role: 'An MIT-IBM Watson AI project',
    about: 'Training and recognition of multimodal data: networks that learn from videos, sounds and text together. PIs: Jim Glass, Hilde Kuehne, Leonid Karlinsky.',
    tag: 'My PhD project',
  },
  tuebingen: {
    kind: 'place', name: 'University of Tübingen', domain: 'uni-tuebingen.de', href: 'https://uni-tuebingen.de/',
    role: 'Eberhard Karls Universität Tübingen, Germany',
    about: 'One of Germany’s oldest universities, founded in 1477. Home of the Tübingen AI Center.',
    tag: 'PhD, 2023 – now',
  },
  ufmg: {
    kind: 'place', name: 'UFMG', domain: 'ufmg.br', href: 'https://ufmg.br/',
    role: 'Universidade Federal de Minas Gerais, Belo Horizonte, Brazil',
    about: 'Public federal university. Its Computer Science department hosts the VeRLab computer vision and robotics group.',
    tag: 'B.Sc. & M.Sc.',
  },
  mmfm: {
    kind: 'event', date: ['Jun', '3'], name: 'What is Next in Multimodal Foundation Models?', domain: 'mmfm-workshop.github.io', href: 'https://mmfm-workshop.github.io/',
    role: '5th MMFM Workshop · CVPR 2026, Denver',
    about: 'Academia and industry on what comes next for multimodal foundation models: model design, training, generalization, efficiency and fairness.',
    tag: 'Co-organizer',
  },
  cvprdc: {
    kind: 'event', date: ['CVPR', '26'], name: 'CVPR 2026 Doctoral Consortium', domain: 'cvpr.thecvf.com', href: 'https://cvpr.thecvf.com/Conferences/2026/CallForDoctoralConsortium',
    role: 'CVPR 2026 · Denver, Colorado',
    about: 'For students close to finishing their PhD: each is paired with a senior mentor and presents a poster on their research.',
    tag: 'Accepted',
  },
  meta: {
    kind: 'place', name: 'Meta', domain: 'about.meta.com', href: 'https://about.meta.com/',
    role: 'Research Scientist Intern, RL Audio team',
    about: '“We’re building the future of human connection and the technologies that make it possible.”',
    tag: 'Now',
  },

  // the profile links in the header (rendered from profiles.js, see cards.js)
  cv: { kind: 'cv', domain: 'Edson_CV.pdf', href: '../data/Edson_CV.pdf', page: '../images/papers/cv.webp', pages: 3, updated: '2025-06-18' },
  scholar: { kind: 'scholar', domain: 'scholar.google.com', href: 'https://scholar.google.com/citations?hl=en&user=tHOHQ7IAAAAJ' },
  github: { kind: 'github', domain: 'github.com/edsonroteia', href: 'https://github.com/edsonroteia/' },
  x: { kind: 'x', domain: 'x.com', handle: 'edsonroteia', href: 'https://twitter.com/edsonroteia',
    about: 'Audio-visual reasoning, multimodal LLMs and test-time adaptation.' },
  linkedin: { kind: 'linkedin', domain: 'linkedin.com', handle: 'in/edsonroteia', href: 'https://www.linkedin.com/in/edsonroteia/' },
  bsky: { kind: 'bsky', domain: 'bsky.app', href: 'https://bsky.app/profile/edsonroteia.bsky.social' },
  mail: { kind: 'mail', domain: 'mail', href: '#' },
};

// Repositories the GitHub card may show (research code only), ranked by live star count.
SITE.repos = ['cav-mae-sync', 'tta-vid', 'AVRT', 'mmfm_website'];

// Full paper titles, as published.
// First page of each paper (page 1 of the PDF, rendered to images/papers/<id>.webp) and the PDF it links to.
// IROS 2019 is closed-access (IEEE), so it gets a typeset title page instead of a rendering.
const PDF = {
  avrt: '../data/avrt.pdf', ttavid: '../data/ttavid.pdf', omnir1: 'https://arxiv.org/pdf/2505.09439', cavmae: 'https://arxiv.org/pdf/2505.01237',
  tpami: 'https://arxiv.org/pdf/2203.15778', cvpr20: 'https://arxiv.org/pdf/2003.14229', wacv20: 'https://arxiv.org/pdf/1912.12655',
};
SITE.pubs.forEach((p) => {
  p.pdf = PDF[p.id] || p.href;
  p.page = PDF[p.id] ? `../images/papers/${p.id}.webp` : null;
  p.full = ['avrt', 'ttavid', 'omnir1', 'cavmae'].includes(p.id) ? `${p.short}: ${p.title}` : p.title;
  p.lower = /^[A-Z][a-z]/.test(p.blurb) ? p.blurb[0].toLowerCase() + p.blurb.slice(1) : p.blurb;
});

/* Tiny helpers shared by the option pages. */
window.$h = (s) => s; // marks HTML template strings
window.page = () => new URLSearchParams(location.search).get('page') || 'home';
window.clock = (el, fmt) => {
  const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: SITE.tz, hour12: false });
  const set = () => (el.textContent = fmt(f.format(new Date())));
  set();
  setInterval(set, 15000);
};

// ?at=<id> or ?y=<px> scrolls once the page is built, so a board panel can show a lower section
addEventListener('DOMContentLoaded', () => {
  const q = new URLSearchParams(location.search);
  const el = q.get('at') && document.getElementById(q.get('at'));
  // scrollTo, not scrollIntoView: inside a board panel, scrollIntoView would also scroll the board
  if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY);
  else if (q.get('y')) scrollTo(0, +q.get('y'));
});
