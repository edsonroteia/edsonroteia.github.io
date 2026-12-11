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

## Illustrations and interactions

The animated line-art figures (the cover cube and the research trajectory) are drawn by a small 3D-to-SVG engine shared with my research slides: 3D points, a camera, a perspective projection, and a frame clock that redraws each visible figure. The source is in `src/` and compiles to the static bundle `js/scenes.js`, which is committed so GitHub Pages needs no build step. After editing `src/`, rebuild with:

```sh
bun build src/scenes.tsx --outfile js/scenes.js --minify --target browser --production
```

`js/site.js` holds the page interactions (sticky header progress, section highlighting, scroll reveals, the trajectory explorer and the publication filters). Figures only animate while on screen, and motion is turned off when the visitor prefers reduced motion.
