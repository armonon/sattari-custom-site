Founder profile, repair and studio updates, shop hero photo, Instagram strip

Published https://sattarimusic.com

Deployment: 6b0f5d5059b9a02c06913840
Rollback deployment: 6b0930f95f3353e84d48f09b
Source: branch feat/profile-repair-studio-pages at fbb48c3 (main 31487d6 plus four commits; PR 58, not merged at publish time).

What changed: a profile page for Mohammad Sattari at /mohammad-sattari (50 years of drumming, live drum recording over tracks). Guitar and drum classes published at $50 per hour. The repair page leads with restoring an old instrument, customizing a guitar and adjustments. The studio page adds recording an instrument or voice, song production and the small rehearsal room at $25 an hour. The shop hero is a photo of the guitar wall; the 3D showroom is not loaded. The home hub features Stem Separator and Tuner & Key, with text links to Learn and Studio. Instagram posts slide three at a time on the About and profile pages.

Verification: full unit suite passed (294 files, 2852 tests), lint and types pass, guarded production build with the live catalog (333 canonical routes), SEO check passed. Draft checked over HTTP (15 routes return 200) and in a browser (shop, profile, home) before publishing.

Manifest-preserving overlay with backend reuse: 4088 files in the deploy, 8 uploaded, no function uploads. Live checks after publishing: 15 routes return 200, the sitemap lists 333 URLs including /mohammad-sattari, inventory responds, staff API still answers 401 without a session.

Not deployed: the `service-inquiry` function's new "Live drum recording" label. The backend was reused, so inquiries sent with that option arrive labelled `drum-recording` until the functions are next deployed.

Not verified: GitHub Actions did not run (jobs are refused with "account is locked due to a billing issue"), so the release gate's browser and soak steps did not run. The Instagram strip renders nothing live because /.netlify/functions/instagram-feed returns 503; it was tested with stand-in images only. An inquiry was not submitted on the live site.

Follow-up for other work in progress: merge PR 58 into main before the next overlay from another branch, or that build will replace these pages' HTML.
