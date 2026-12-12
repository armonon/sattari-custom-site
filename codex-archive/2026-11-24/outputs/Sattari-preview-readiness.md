# Sattari preview qualification

The direct baseline Vite build passes with network access denied and writes restricted to task output/cache folders. It bypasses `npm run build`, growth inventory, prerendering and production tooling. Existing source and dependency files remain unchanged.

The full output is **180,064,738 bytes** across 470 files. Three WASM files are roughly 26–28 MB each, exceeding the managed preview’s 16 MiB per-file and 64 MiB total bounds. The full separator also needs a module worker and a pinned 180,534,758-byte external ONNX model. Current preview restrictions block those dependencies; they are not being relaxed for this keyboard task.

A smaller harness builds the **actual StemPlayer component** with two existing local drum/bass WAVs: **6,562,828 bytes across eight files**. It fits current preview bounds and uses no separation model, backend or external network. Its source lives outside the project. The harness imported the successful attempt `f2d194b8-5e0c-45dc-b1e4-967a0a7a1639` and compiled into its ignored `dist/operator-review` directory. The source fingerprint matched before build, after build and after browser checks.

All three browser acceptance cases passed in Chrome using the real patched attempt: Home on the native Drums slider moved it to zero while playback stayed at eight seconds; Home on the focused Play button left playback unchanged; Home on the page body reset playback to zero. This proves keyboard/UI behavior only. Beat-grid, time-stretch workers, inference, full-song separation and phone/network preview are separate qualifications.

Detailed build receipts, measured sizes and unchanged-source evidence are under `work/sattari-preview-evidence/`; the reusable task-only harness builder is `work/sattari-player-qualification/build.mjs`. No original checkout, production site, global preview limits or network policy was changed.

See `Sattari-keyboard-browser-evidence.json` for exact hashes and observed DOM values, and `Sattari-keyboard-browser-notes.md` for the review summary. Review was not accepted and nothing was merged or published.
