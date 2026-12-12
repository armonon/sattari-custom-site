# Stem splitter SEO expansion — local implementation

Status: implemented and tested in the isolated `seo/stem-intents-20261018` worktree. Not published or pushed. Original worktree, previous immutable candidate and live release `6ad4fe6625aec130c4990fcd` were not changed by this task.

## Capability evidence and boundaries

- `src/utils/stemSeparator.js`: four source IDs (vocals/drums/bass/other), 44,100 Hz, limits of 20 tracks, 100 MiB per file, 300 MiB queued input, 600 seconds per track and 512 MiB retained output. Browser decoding determines codec support.
- `src/utils/stemSeparatorEngine.js`, `stemSeparatorClient.js` and `stemSeparator.worker.js`: browser worker inference. Selected results are retained from four computed source groups. No new inference, model or performance claims were introduced.
- `src/utils/stemSeparatorModel.js`: pinned Hugging Face model, 180,534,758 bytes (about 172 MiB), checked and cached where available. Network model/site requests are distinct from audio processing; do not claim zero network use.
- `src/pages/StemSeparatorPage.jsx`, `src/hooks/useStemSeparator.js`, `stemSeparatorDownload.js`: individual WAV and ZIP downloads, temporary page-session results. ZIP is not a combined backing mix. Existing reference documents 44.1 kHz stereo 32-bit floating-point WAV.
- `src/labs/split/StemMixer.jsx`: separate Alpha `/studio/split` supports preview mute/solo. Its session storage must not be attributed to `/stem-separator`. This expansion leaves that app unchanged.
- Existing demo is an eight-second synthetic groove without vocals. It supports a workflow demonstration, not a vocal-quality benchmark. No model download or music-corpus evaluation was performed for this copy change.
- Public read-only checks confirmed HTTP 200 for the main separator, reference, Split app and three relevant practice guides; see `../evidence/stem-seo-current-routes.json` from the workspace root.

## Intent map and exact edits

| Intent | Existing destination | Change |
| --- | --- | --- |
| Stem splitter / separator | `/stem-separator` | Focused title/description, explanatory introduction and links to removal recipes and bass practice. |
| Output selection / remove versus isolate | `/tools/stem-separator#stem-mixes` | Six recipes using actual source IDs; clear manual alignment/export instructions and limitations. |
| Vocal removal, vocal isolation, karaoke | `/guides/remove-vocals-for-karaoke` | More precise description; existing detailed karaoke/acapella workflow reused. New links point here. |
| Drum isolation / drumless practice | `/guides/make-drumless-practice-tracks` | Existing detailed practice instructions reused, now linked from both relevant recipes. |
| Bass isolation / bass removal / bassless practice | `/guides/practice-bass-with-isolated-stems` | Expanded title and section explaining which files to keep, alignment, leakage and no transcription claim. |
| Questions about removal | `/tools/stem-separator#questions` | Two FAQs explain drum/bass removal and how vocal removal relates to stem splitting. |

No new keyword doorway routes. Existing canonical URLs, Article/Breadcrumb/WebApplication data and sitemap membership are retained. No ratings, fabricated FAQ rich results, volume estimates or ranking promises. No new free/unlimited/speed/privacy claims; existing source-supported qualifications remain visible.

## Verification and release boundary

49 focused separator/content/engine tests plus 14 metadata tests passed. TypeScript and focused ESLint passed. Production build passed using existing dependencies and public inventory. Built SEO audit result is recorded in `../evidence/stem-seo-built-audit.log` from the workspace root. Tests check source-ID complements for removal recipes, rendered content, links, canonical tags, article attribution, structured data and actual limits.

The source-only build has 93 sitemap URLs and is not a complete replacement for the live manifest (107 URLs and retained Downloads). A new release requires a fresh immutable live baseline, an additive manifest-preserving assembly, shared-entry/SSR consistency checks and hosted qualification. The previous release plan intentionally expects an older baseline and must not be reused. No deployment was attempted, no guard changed, no denial occurred and no write outcome is uncertain. Source push remains held for the owner's public/private repository decision.

## Final publication status

Published and verified: `6ad51a68879c267f95bc1df6` at https://sattarimusic.com. Final prepublication baseline check passed at 19:16:32 UTC on October 18, 2026. Actual production verification confirms 1,910 file hashes, unchanged backend configuration and critical routes; all 107 sitemap URLs pass with unique titles, canonicals and descriptions. Five affected/relevant SEO pages match exact qualified HTML hashes and expected content.

Hosted qualification passed Clean DSP/export, decode race, failure-state handling and a two-minute 30-cycle lifecycle test (42 asset hashes, no application errors). PWA qualification passed six offline studio routes and Pocket Ableton export; no audio/model/user-data cache entries. These are scoped synthetic browser checks, not physical iPhone or vocal-quality certification.

Only public compiled artifacts were uploaded. Source was not pushed. Repository privacy choice remains pending; no deployment guard or security setting changed. No denial or uncertain outcome remains. The rollback target is `6ad4fe6625aec130c4990fcd`; see the fresh baseline and rollback record in ../../stem-release/. This status supersedes earlier local-only checkpoints.
