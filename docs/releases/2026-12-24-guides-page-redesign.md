Guides page redesign

Published https://sattarimusic.com

Deployment: 6b2ce1cfd1febfb125e0636d
Rollback deployment: 6b2c9a45b0997caabe226638
Source: branch claude/guides-page-redesign, commit 124133c.

The guides index now starts with search, a link to the free tuner, and a choice of instrument and task. Tasks without a guide for the chosen instrument are hidden. All 49 guides have a short title, one line and their own thumbnail, cut by scripts/render-guide-thumbnails.mjs from photographs and tool screenshots already on the site; third-party photographs are credited at the foot of the page. Search returns one result per guide, tolerates misspellings and plain wording, and links to the shop or lessons for price and lesson questions. The six older section links (such as /guides#tuning) still work.

Verification: 302 test files (2,921 tests), lint, type check, SEO check on 342 pages and the guarded production build with the live catalog. Manifest-preserving overlay with backend reuse, no function uploads. The published draft was checked in Chrome at desktop and phone widths for contrast, keyboard use, Back, old section links and overflow, and the checks were repeated on the live site.

Not verified: a physical phone, a slow connection or a screen reader. Design review was done by an AI reviewer, which scored the previous draft 8.5 out of 10; the final search fixes were not scored again. The snare guide uses a photograph of a drum kit because no snare close-up was available.
