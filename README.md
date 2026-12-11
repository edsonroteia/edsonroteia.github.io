Credit goes to Jon Barron's public academic website: https://jonbarron.info/. Feel free to clone this code for your own personal use.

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

`index.html` is a static page that renders itself from a few plain scripts in `assets/`; there is no build step.

- `assets/content.js`: all the text (bio, news, papers, roles, links). Edit this to update the page.
- `assets/figs.js`: the method figure for each paper, drawn as SVG.
- `assets/cards.js`: the pop-up cards for people, places and the profile links (CV, Scholar, GitHub, LinkedIn, X, Bluesky, email). GitHub and Bluesky are fetched live; the rest comes from a snapshot.
- `assets/profiles.js`: that snapshot. Refresh it with `python3 scripts/update-profiles.py`.
- `assets/base.css`: fonts and shared base styles; the page's own styles are inline in `index.html`.

`images/papers/` holds the first page of each paper (shown on hover) and `images/figs/` the photos used inside the method figures. Motion is turned off when the visitor prefers reduced motion.
