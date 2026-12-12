# SEO implementation review — 18 October 2026

Local changes only. No deployment, push, account changes or index-submission actions.

## Baseline and deployment boundary

Reused `armonon/sattari-custom-site` from `/Users/lillypad/Projects/sattari-openclaw-integration-20261010`, commit `7667f9b`. The original checkout has unrelated untracked QA media, preserved untouched. Work is on `seo/verified-intent-20261018` in an isolated worktree backed by a local shared clone. No dependency installation. Existing dependencies are linked read-only; test caches are local.

Read SEO_NOTES.md, SEARCH_GROWTH.md, BUSINESS_PROFILE_READY.md and the deployment workflow. No AGENTS.md found in this repository or checked parent directories. Coordinated scope with the real StemDeck audit and Creating Co preview tasks. No StemDeck edits.

The live site is served by Netlify. It is not identical to this source checkout: its sitemap has 96 URLs, including 16 download URLs absent from the source sitemap; this checkout has 13 other routes not in the live sitemap. Preserve the existing `SATTARI_FULL_DEPLOY_ALLOWED` guard and Netlify production-build restriction. Do not deploy this whole checkout or replace the live sitemap with its 93-URL output. A future release needs source/live parity review and the established release qualification gate.

## Technical changes before content

1. Prerender now fails when inventory is unreachable, degraded or malformed. Previously it silently substituted the built-in catalog, exposing hidden products and representing all defaults as in stock. The loader preserves verified staff overrides, hidden products and sold-out stock. It accepts the current public inventory response. The operational cost is intentional: an inventory outage now blocks a build.
2. Product JSON-LD no longer uses a URL slug as an invented manufacturer part number. SKU remains the site identifier; MPN is emitted only when explicitly supplied by the catalog.
3. The new category-to-violin-strings link follows catalog visibility; a hidden product loses that link.

Regression reproduction: seven failures before the fixes; the same 15 tests passed afterward. This is source-level evidence, not a claim that the first two defects currently affect live indexing.

## Prioritized page map

| Priority | Intent and existing destination | Implemented or retained scope | Publication gate |
| --- | --- | --- | --- |
| P1 | Store discovery `/`, visit `/visit` | Homepage metadata and visible introductory copy identify the appointment-only Woodland Hills store. Existing visit/NAP retained. | One location, no fixed store hours or branch claims. |
| P1 | Sales `/shop`, `/shop/violins`, `/shop/guitar-bass` | Existing catalog categories retained; violin and guitar guidance enriched. | Exact size, model, price and stock come from catalog. No new empty categories. |
| P1 | Violin strings `/product/violin-strings` | Added direct, visibility-aware category link; existing product specifies ball ends and 4/4–3/4 fit. | No guessed gauge, material or availability. |
| P1 | Guitar strings and setup `/services/guitar-setup-los-angeles` | Added restringing inquiry checklist and matching visible/schema FAQ; includes string type, gauge, tuning, action/buzz symptoms and assessment. | No new guitar-string inventory claim, automatic service bundle or advanced repairs. |
| P1 | Repair hub `/services/instrument-repair-los-angeles` | Focused Woodland Hills title; existing assessment, quote and timing guidance retained. | Exact technician scope remains to be confirmed. |
| P1 | Violin setup `/services/violin-repair-los-angeles` | Existing useful assessment guidance retained. | Bow rehair, soundpost/bridge work, restoration and structural work not newly offered. |
| P1 | Drum/percussion `/woodland-hills-drum-shop`, `/shop/cymbals`, `/shop/sticks`, `/shop/essentials` | Existing product-led coverage and buying guides reused. | No full-kit stock or specialist restoration promises. |
| P2 | Lessons `/services/music-lessons-los-angeles` | Focused title and inquiry preparation: instrument, experience, goals, times; teacher/rate/format confirmation. | Ages, credentials, instrument availability, methods and online teaching require confirmation. |
| P2 | Rentals `/services/instrument-rentals-los-angeles` | Added dates, accessories, pickup/return, deposit and damage-terms checklist. | No rent-to-own, model or price guarantees. |
| P2 | Rehearsal `/services/rehearsal-space-los-angeles` | Inquiry wording avoids promising automatic booking/email completion. | Room, capacity, equipment and live booking-provider status need confirmation. |
| P2 | Studio rental `/services/recording-studio-rental-los-angeles` | Separates space inquiry from staffing and engineering; confirmation before booking. | Recording production, mixing/mastering, podcast/voice-over services are not established by room rental. |
| P2 | Guides `/guides` | Reused existing violin buying/care, guitar, cymbal, sticks and pad guidance. | Source-only guides need deployment parity review; no copied articles or one-page-per-query expansion. |
| P3 | Additional families, pro audio, amps/effects, Persian/world services | Private backlog only. Existing darbuka product remains the evidence-backed world-instrument destination. | Confirm exact instrument names, stock, qualifications and service delivery before public additions. |

Existing Encino, Calabasas and Los Angeles area pages remain audience pages linked to the Woodland Hills business. No additional cities, branches, addresses, travel times or city/instrument matrix was created. Existing violin alias canonicalization remains unchanged.

## Evidence and inputs

The three specified Library inputs were retrieved with identity metadata and remain unchanged in `../../inputs`. Base CSV: 1,240 rows, 370 P1 / 216 P2 / 654 P3. These priorities are editorial, not measured demand. `../../evidence/keyword-routing.json` maps every candidate to an existing intent destination or an unassigned backlog. Routing is not approval to publish any exact offering.

Checks completed:
- 66 tests across seven focused suites, one worker.
- TypeScript `--noEmit` passed.
- Focused ESLint and `git diff --check` passed.
- Offline SSR audit with a fresh public inventory snapshot: 100 routes, 93 canonical indexable pages; unique titles/descriptions, one H1, canonicals, business identity, matching visible FAQs and incoming links passed.
- Ten sampled public HTML routes returned HTTP 200, with nonempty HTML, H1 and route-specific canonical. Robots and sitemap also returned 200. The prior empty Calabasas/lesson/rehearsal extraction was not reproduced by direct HTTP.
- Robots allows public pages and the inventory renderer endpoint while excluding private APIs. This patch leaves robots, redirects, sitemap generation rules and ownership verification unchanged.

Artifacts: `../../evidence/regression-before.log`, `regression-after.log`, `focused-tests.log`, `typecheck.log`, `lint.log`, `source-route-audit.json`, `live-route-audit.json`, `keyword-summary.json` and `keyword-routing.json`.

Follow-up qualification: full `npm run build` passed using existing dependencies and current public inventory. `npm run test:seo` passed all 93 generated public pages. Build output is 167 MiB; free disk was 10 GiB before and 9.8 GiB afterward. Desktop homepage (1440×1000) and mobile homepage/service page (390×844) screenshots were inspected. Both mobile pages had document width equal to viewport width; mobile menu expansion, restringing FAQ expansion, and category-to-string-product navigation passed. No inquiry, checkout or account form was submitted. The full audio/release gate remains unrun because this source does not have live runtime parity. Neither local rendering nor a passing build establishes Google indexing. A sandbox-restricted Vite WebSocket listener logged EPERM during the offline audit; SSR completed successfully without using that listener.

## Private business validation backlog

Do not publish the following as offerings until individually confirmed:
- Fret leveling/refrets, neck resets, structural repairs, electronics, vintage restoration, bow rehair, bridge carving, peg fitting and soundpost work. Establish in-house capability versus referral.
- Viola/cello/upright bass, piano/keys, brass/woodwinds, guitar-family extensions and rare/world inventory; distinguish Persian tar/setar from Indian sitar.
- Pro-audio retail, amps/effects, microphones, interfaces and recording equipment inventory.
- Teacher credentials, ages/levels, methods such as Suzuki, instrument-specific availability and paid online lesson formats.
- Rental models, dates, deposits, damage terms, returns and rent-to-own.
- Room capacity, equipment list, accessibility/parking, engineer provision, recording production, mixing/mastering, podcast and audiobook work.
- Genuine MPN/GTIN, product condition evidence, warranty/returns/delivery policies, review provenance and current stock.

Current Search Console evidence is recorded separately in `../../evidence/search-console-2026-10-18.json`; September 30 figures in SEARCH_GROWTH.md remain explicitly historical. No Business Profile, Merchant Center or search account changes were made.

## Current Search Console checkpoint

Read-only on October 18: Web performance, selected three months with chart data September 22–October 16, shows 38 clicks / 973 impressions / 3.9% CTR / 9.5 average position. Sitemap Success, last read October 15, 96 discovered pages. Indexing report updated October 11 shows 79 indexed and 37 excluded: 13 alternate canonicals, two duplicates, one 404, one redirect, and 20 discovered but not indexed. These are report counts, not all defects.

Both duplicate examples (`/services/drum-repair-los-angeles` and `/services/music-classes-los-angeles`) currently return the intended 301 redirects, already configured in this source. `/main` currently returns 404, has no matching source route/internal link, and has no established replacement; retain the 404 pending evidence rather than redirect arbitrary missing content to home. Do not request validation until the relevant live state has been reviewed. No account or indexing actions were taken.

## Immutable production retention and release blockers

Current captured production baseline: `6acd6c277f607af0002ce759`, immutable URL `https://6acd6c277f607af0002ce759--sattari.netlify.app`. Its manifest contains 1,734 static files, 24 functions, three schedules and the product-not-found edge function. All 16 live-only sitemap download pages were fetched from this immutable deployment and SHA-1 verified against the manifest. Exact route/hash evidence and retained HTML are under `../../evidence/retention/`. The downloads subtree contains 58 manifest entries, including shared assets; retain the entire subtree and its navigation, not just 16 HTML documents.

PR36 retired legacy alpha artifacts; PR39 superseded the obsolete plugin landing work. These do not authorize removing the current production download pages or restoring retired packages. PR44 remains open/unmerged at `3a217a445e846edac41858ba6bad3e1ecbb7734f`; its Clean race/error/playback fixes were published separately and must survive. The checked-out source predates that integration and its navigation omits Downloads. Publishing its shared entry would risk regressing live behavior even if all old files were retained.

Release policy: start from a freshly captured immutable production manifest; preserve every existing static hash outside an explicitly reviewed SEO allowlist, all functions/schedules/edge configuration, live download navigation and PR44 Clean behavior. Retain all 96 live sitemap URLs and only add qualified canonical routes. A route-scoped implementation must also preserve client hydration/runtime behavior; copying only edited prerender HTML is insufficient. No deployable parity-qualified candidate has been produced, and no guard was bypassed.

Repository privacy check on October 18 returned `visibility: public` for `armonon/sattari-custom-site`. The latest instruction requires repositories and private data to remain private, so no patch was pushed to that public destination and no visibility/account settings were changed. Push is pending a verified private destination or explicit clarification of the intended repository boundary; deployment is pending runtime parity qualification. Neither operation was denied by automatic approval review or attempted with uncertain outcome.

Library transfer/upload tools are no longer exposed in this execution context. The report and patch remain local; no substitute Page upload or private evidence upload was performed.

## Follow-up: local runtime reconciliation

The local candidate now restores Downloads document navigation and reuses the exact PR44 Clean source/tests. Five targeted regressions reproduced before; 27 navigation/Clean/DSP tests pass afterward. A sequential rebuild, 93-page built SEO validation, typecheck and focused lint pass. Candidate browser checks cover Downloads, Clean synthetic-audio processing, app-to-home navigation and the mobile menu. An initial hydration mismatch was caught and corrected by synchronizing 19 SSR shells while asserting unchanged app main content (apart from React IDs).

`../../immutable-candidate/manifest.json` records all 1,734 baseline paths: 1,642 retained exact, 92 replacements and 93 additions, with no deletion. Downloads root plus its 58 subtree files are retained, as are all 96 live sitemap URLs; 11 existing guides bring the candidate sitemap to 107. All 24 backend archives and the edge archive have been rehashed; configuration and three schedules remain unchanged. Detailed readiness and rollback records are in `../../immutable-candidate/READINESS.md` and `ROLLBACK.md`. Local verification passed; the exact additive artifact still needs the full release/audio/soak and hosted runtime gates and an approved normal workflow capable of preserving this manifest. The source-only whole-site deploy guard stays intact.

The active production runtime was found to lack PR44's Clean changes despite retaining the older fixed assets. The fix is now present in this local candidate; it has not been released. Parent is resolving repository privacy. No push or deployment occurred.

## Final local overlay qualification

The exact assembled candidate passed Clean DSP/WAV export, delayed decode and failed-replacement tests, and a 120.853-second / 31-cycle lifecycle soak with all audio contexts closed on navigation. Forty-two loaded asset hashes match the manifest. Offline testing found and fixed stale preload/style references in retained application heads without rebuilding. All six documented studio pages and Pocket export work offline; the current production-worker-to-candidate migration and user-controlled update both pass. Clean remains online-only. Detailed evidence and the established reviewed overlay release path are in ../../immutable-candidate/READINESS.md and NEXT_STEP.md. A ready-for-hosted-draft plan is prepared; only actual hosted routing/runtime verification and publication remain outside this explicitly local task. Whole-site guards, production and public repository remain unchanged.

## Published release — final status

Published to https://sattarimusic.com on October 18, 2026 through the established manifest-preserving overlay workflow. Deployment `6ad4fe6625aec130c4990fcd` is ready and published; production verification passed. This final status supersedes the earlier local-only checkpoints below.

The immediate prepublication check at 17:19:22 UTC confirmed baseline `6acd6c277f607af0002ce759` and its complete static/backend configuration unchanged. Hosted qualification passed exact file hashes, all 107 sitemap pages, runtime routes and headers, Clean export/replacement handling and 31-cycle lifecycle soak, and six offline pages plus Pocket Ableton export. The existing release script then published this exact draft. Actual public production checks passed afterward: 1,827 file hashes, 24 functions, three schedules, edge configuration, Downloads routes, access checks, redirects and all 107 sitemap pages with unique titles and correct canonicals.

Only 185 compiled public HTML/JS/XML additions/replacements (4,246,040 bytes) were uploaded. No private source, evidence, tests, credentials or account records were published as files. All 1,734 baseline paths remain; the whole-site guard is unchanged. Source push is still held pending the owner's public-repository/private-destination decision. No visibility or account changes occurred.

Evidence: `../../immutable-candidate/production-verification.json`, `production-seo-verification.json`, `before-publish.json`, `public-upload-manifest.json`; hosted browser logs are in `../evidence/`. Candidate manifest SHA-256: `fde5cacf7e372b3e32a6d1879d23787b404c160bb48e2abcc188176dd3fb1201`. Rollback target and procedure remain in `ROLLBACK.md`. No denial or uncertain write outcome remains.
