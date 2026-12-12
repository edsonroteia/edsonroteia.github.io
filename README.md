# Edson Araujo’s research site

The original academic site was based on [Jon Barron’s website](https://jonbarron.info/).

## Analytics

This site uses Cloudflare Web Analytics, which is free and shows page views, visitors, and country-level traffic in the Cloudflare dashboard.
The token is public client-side configuration, not a secret. This tracks visits to pages that load `analytics.js`; direct PDF or image file hits are not counted by this JavaScript tracker.

To update the analytics token:

1. In the Cloudflare dashboard, go to Web Analytics and add `edsonroteia.github.io` as a site.
2. Copy the token from the JavaScript snippet Cloudflare gives you.
3. In `index.html`, update the `cloudflare-web-analytics-token` meta tag with that token.
4. Deploy the site. Analytics data can take a few minutes to appear.

References:

- https://developers.cloudflare.com/web-analytics/about/
- https://developers.cloudflare.com/web-analytics/get-started/
- https://developers.cloudflare.com/web-analytics/data-metrics/dimensions/

## How the homepage is built

GitHub Pages serves the checked-in `index.html`. The profile, publication titles, authors, project links and citations are readable without JavaScript. The browser adds the diagrams and moves each paper’s existing citation into its preview.

After editing `assets/content.js` or the homepage templates in `scripts/render-home.cjs`, run the following from the repository root with Node.js. No package installation is needed.

```sh
node scripts/render-home.cjs
node scripts/render-home.cjs --check
```

Commit the generated `index.html` with the source change. The script updates only the marked metadata and profile sections. Keep the optional text version in `index.md` in sync when changing the research or publications.

The root `sitemap.xml` lists the homepage and the canonical URLs of the AVRT, TTA-Vid and CAV-MAE Sync project sites. Those sites live in their own repositories under `docs/`. Update the respective `lastmod` after substantive changes. Leave alternate formats, query strings and pages marked `noindex` out of the sitemap.

- `assets/content.js`: all the text (bio, news, papers, roles, links). Edit this to update the page.
- `assets/figs.js`: the method figure for each paper, drawn as SVG.
- `assets/cards.js`: the pop-up cards for people, places and the profile links (CV, Scholar, GitHub, LinkedIn, X, Bluesky, email). GitHub and Bluesky are fetched live; the rest comes from a snapshot.
- `assets/profiles.js`: that snapshot. Refresh it with `python3 scripts/update-profiles.py`.
- `assets/home.js` handles publication navigation, the enlarged figures and the theme switch.
- `assets/base.css` defines local fonts and shared styles. The homepage and profile cards use `assets/home.css` and `assets/cards.css`.

`images/papers/` holds first-page previews for papers that have one. Other papers show a title and summary on hover. The method figures use photos and illustrations in `images/figs/`. Motion is turned off when the visitor prefers reduced motion.

The DeCoDe illustration uses the four pose images and the three example logits from [Figure 1 of the paper](https://arxiv.org/pdf/2607.00125#page=2).

## Opening view and previews

The homepage starts with a centered profile and paper list. Select **Research overview** or pause over a paper to move the list left and open a preview alongside it. Keyboard focus on a paper also opens its method. Links that select a paper open directly in this view. The **Overview** button shows the research topics, and the close button or Escape returns to the centered page. On smaller screens the overview and papers expand inline. Hovering over a name opens a profile.

The overview introduction lives in `SITE.research` in `assets/content.js`. The illustration reuses the example frames from AVRT and a schematic waveform.

The previews use local files from `images/logos/` and the existing `images/meta-logo.svg`. The LinkedIn experience list shares the logo paths in `SITE.cards` with the individual previews. The source links below document the downloaded marks.

| Organization | Source file |
| --- | --- |
| [University of Tübingen](https://github.com/uni-tuebingen) | [tuebingen.jpg](https://github.com/uni-tuebingen.png?size=160) |
| [MIT-IBM Watson AI Lab](https://medium.com/@MITIBMLab) | [mit-ibm.png](https://miro.medium.com/v2/resize%3Afit%3A2400/2%2As38RpfFJoBRwNZDpCfMuMA.png) |
| [UFMG](https://www.ufmg.br/) | [ufmg.png](https://open.ieee.org/wp-content/uploads/Universidade-Federal-de-Minas-Gerais-UFMG.png) |
| [UC Berkeley](https://www.berkeley.edu/) | [berkeley.png](https://www.google.com/s2/favicons?domain=www.berkeley.edu&sz=128) |
| [CVPR and MMFM](https://mmfm-workshop.github.io/) | [cvpr.svg](https://mmfm-workshop.github.io/public/assets/conference/cvpr-navbar-logo.svg) |
| [ICLR](https://iclr.cc/) | [iclr.png](https://www.google.com/s2/favicons?domain=iclr.cc&sz=128) |
| [IEEE ASRU 2025](https://2025.ieeeasru.org/) | [asru.png](https://confcats-siteplex.s3.us-east-1.amazonaws.com/asru25/thumbnail_asru25_logo_sample2_314501a8b2.png) |
| [GitHub](https://github.com/logos) | [github.png](https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png) |
| [Google Scholar](https://scholar.google.com/) | [scholar.png](https://www.google.com/s2/favicons?domain=scholar.google.com&sz=128) |
