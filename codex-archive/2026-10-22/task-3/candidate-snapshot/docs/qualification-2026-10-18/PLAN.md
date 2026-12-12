# StemDeck integrated-candidate qualification

Preparation only, 2026-10-18. Source baseline: `29767eb40d2d943e8d7fd5fee16f728cf061ce43`. Assigned tree verified clean before these additions. No tests below have run in this task. No feature code changed.

## Run boundary and identity

Wait for the integration owner to provide a committed clean candidate, its own dependency installation, evidence/capture volume and exclusive test/browser slot. Do not install here. Keep the production SEO/Clean/Downloads overlay separate: this source SHA is not a deployed-manifest identity. Record candidate SHA, lockfile/source hashes, browser executable/version, OS, test start/end UTC, fixture hashes and built-tree digest. Do not amend or edit a running candidate. Recheck clean state afterwards. Save failures before fixes; fixes need a new SHA.

The existing stable-candidate protocol applies. Its default recording preflight retains 5 GiB and the release gate explicitly retains only 2 GiB: neither satisfies this assignment's 10 GiB reserve. Use the additional preflight below immediately before each run on the actual volume, with actual total channels and planned duration; it budgets three float-PCM copies plus 10 GiB. Stop on failure/missing telemetry. Browser storage quota must independently cover capture/recovery data; OS headroom is not quota. No cleanup/deletion to force a pass.

## Reproduction commands (not executed)

From the integrated candidate root, with an existing external evidence directory and no concurrent build/audio test:

```sh
node scripts/qualification-storage-preflight.mjs /absolute/evidence/volume 120 10
node scripts/create-studio-release-fixtures.mjs /absolute/evidence/fixtures
STUDIO_GATE_OUTPUT=/absolute/evidence/gate node scripts/studio-release-gate.mjs
```

The last command is the existing full gate and MUST wait for allocation. It builds, runs browsers and soaks; it is not a lightweight smoke command. It already invokes the browser runner and 120-second windowed soak: do not duplicate those concurrently. Preserve exact logs and stage results. Confirm the fixture provenance gap below before including the long compressed fixture in an approved-media run.

For a captured/exported file, when existing ffmpeg/ffprobe are available:

```sh
node scripts/verify-studio-recording.mjs /absolute/evidence/export.wav
ffprobe -v error -show_entries format=duration,size:stream=codec_name,sample_rate,channels,bits_per_sample -of json /absolute/evidence/export.wav
```

The recording verifier only proves decodability and peak above -90 dBFS; it does not prove transparent export, correct channels, timing or listening quality. Do not install codecs to fill gaps without resource coordination.

## Acceptance matrix

| Check | Target criterion | Evidence / owner |
| --- | --- | --- |
| Candidate gate | Every current stage passes; no timeout, missing stage or source change; preserve warnings | `studio-release-gate.mjs` report; integration owner |
| Export container | Actual downloaded WAV decodes fully; selected stereo/48000Hz/24bit format matches bytes | File SHA, ffprobe and decode log; qualification |
| Controlled export | Fixed 8-second selection, no FX/tails: duration error at most one 48kHz sample; nonzero PCM, no full-scale clipped samples; both channels expected by routing | Candidate-specific export settings and PCM report; qualification; no comparison to historical 8.649333s capture |
| Export signal | Existing master reference maximum PCM error <2e-6; all master/arrangement QA assertions pass | Browser PCM oracle output; qualification. Quantization/processing settings must match oracle |
| Repeat export | Two renders of deterministic dry project have identical decoded PCM; compare PCM, not container metadata | Both export hashes and decoded comparison; qualification |
| Synthetic endurance | Existing 60s recovery and 120s windowed checks complete; zero asserted underruns, missing frames, read deadlines or PCM errors | Existing runner reports; classify as synthetic only |
| Performance | Log application import-ready and export-start/download-complete times, workload, host load, memory source, browser and repeats; no callback-time-as-CPU claims | No numerical latency SLA established; timings are descriptive, not a performance pass |
| Timing and recovery | Timing/recovery owners supply passing fixtures and exact tolerances on same candidate; missing evidence remains UNRUN | Owner reports; no overlapping feature edits |
| Separation and listening | No quality PASS without rights-cleared musical source/reference, settings, named listener/output equipment and actual observations | Separate listening log; blocked pending supplied media/equipment; no invented ratings |

The dry 8-second export and repeat-render checks are proposed candidate targets, not claims about current behavior. Any mismatch is retained as failure and reported before changing thresholds. Soak duration does not certify longer sessions. Physical 30/60/120-minute ladder requires two rights-cleared full-length songs, named interface/input, monitoring topology, recording permission and fresh capacity/quota checks per repository protocol; it is not authorized for this preparation task.

## Browser/device matrix

| Surface | Cases | Current status |
| --- | --- | --- |
| Recorded Chromium desktop, isolated local origin | Import/play/capture/export; full automated gate | UNRUN; await slot |
| Same browser at 1440/615/390px; 320px targeted usability check | Built UI action visibility, capture/export workflow | UNRUN; emulation only, coordinate usability owner |
| Installed Safari/WebKit and Firefox | Same short owned-fixture workflow, codec support/error path | UNRUN; only if resources allocated; WebKit automation is not Safari hardware proof |
| Physical iPhone/Safari | Actual device/OS, gestures, audio unlock, route changes, background/resume, export/save | UNRUN; hardware/operator absent |
| Physical Android/Chrome | Same actual-device workflow | UNRUN; hardware/operator absent |
| Named audio interface/headphones | Cue/monitor/input routing and listening | UNRUN; hardware/topology/permission absent |

Record browser version, OS, real-device model or explicit emulation, sample rate, output route, processing settings and evidence per cell. Screenshots must be actual UI captures and saved to Library through supported tools when authorized; none exist from this task.

## Provenance and coverage gaps

`fixture-manifest.json` binds existing fixture bytes and generator source. The 220Hz release tone and the documented 30-second MP3/AAC chirps are original synthetic fixtures. Source documentation provides chirp recipes but not encoder versions, so do not promise byte-identical re-encoding. No generator was executed here.

The three-minute AAC is described as generated by QA comments, but an exact recipe/provenance chain was not established. Ask its owner to confirm before adding approved-media claims. The audit's original 120BPM/A440 fixture is historical evidence outside this candidate; it is not copied or revalidated here. No full-length owned songs, separate ground-truth stems, actual listening logs or physical-phone evidence have been identified. Synthetic BPM metadata does not prove tempo/key analysis, musical separation quality or perceived audio quality.

## Results for this preparation

PASS: assigned baseline HEAD; clean starting state; approximately 39 GiB free; instructions and existing QA read; fixture byte hashes recorded.
FAIL: no product checks executed, so no product failures claimed.
UNRUN: all browser/audio/export/soak/listening/physical tests, build, lint, unit and types. Preparation-file syntax/consistency checks are reported separately by the task handoff.
