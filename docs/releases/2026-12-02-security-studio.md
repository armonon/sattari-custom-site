Dependency security patches and studio workspace updates

Published https://sattarimusic.com

Deployment: 6b0fad35eefcabb64f182900
Rollback deployment: 6b0f5d5059b9a02c06913840
Source: main at c1c9a31 (PR 58 and PR 56 merged).

What changed on the live site: the client bundle is built with react-router-dom 7.18.7 (GHSA-2rq8-3rm6-2w8f, GHSA-qhgm-jj2j-75wj). Canvas, Pocket, Press and Vox workspace refinements and the four-deck performance overview in Songboard. Product pages carry mpn, itemCondition and optional gtin/review schema. Recompressed gallery and product images.

Verification: full unit suite passed (299 files, 2863 tests), lint and types pass, `npm audit` reports 0 vulnerabilities, guarded production build with the live catalog (333 canonical routes), SEO check passed. Draft checked over HTTP (20 routes return 200) and in a browser (Canvas, Pocket, Press, Vox, Songboard load with no console errors) before publishing.

Manifest-preserving overlay with backend reuse: 4193 files in the deploy, 8 uploaded, no function uploads. Live checks after publishing: 15 routes return 200, the sitemap lists 333 URLs, inventory responds, the staff API answers 401 without a session, checkout refuses an empty cart with 400.

Merged but NOT live, because the backend and site configuration were reused:
- `create-checkout-session`: the 100-line cart limit
- `service-inquiry`: the "Live drum recording" label
- `netlify.toml`: the `Cross-Origin-Opener-Policy` header (absent on the draft and on production)
These need a deploy that builds the functions and applies `netlify.toml` (a Netlify build), not a static overlay.

Not verified: GitHub Actions did not run (jobs are refused with "account is locked due to a billing issue"), so the release gate's browser and soak steps did not run. The studio pages were loaded but their audio features were not exercised. No order or inquiry was submitted on the live site. The Instagram strip renders nothing live while /.netlify/functions/instagram-feed returns 503.
