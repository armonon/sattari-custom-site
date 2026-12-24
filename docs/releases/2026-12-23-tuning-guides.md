Tuning guides with the live tuner on each page

Published https://sattarimusic.com

Deployment: 6b2c9a45b0997caabe226638
Rollback deployment: 6b2c4aeea728defbab7d9a87
Source: branch claude/instrument-tuning-articles-sattari-3c1ddf (PR61), main fa4d6a3 merged in.

Nine new guides: the live tuner, guitar, bass, ukulele, violin, viola, cello, Persian tar and setar, and oud. Each is a short numbered lesson with peg-safety steps, credited photographs of real instruments and the live tuner embedded under the introduction. The guides index has a tuning section, and each tuner page links to its guide. The tuner now holds its last reading for one second after a plucked note fades. Citations inside every guide are now labelled "Source:".

Verification: 300 test files (2,883 tests), lint, type check, SEO check on 342 pages and the guarded production build with the live catalog. Manifest-preserving overlay with backend reuse: 17 files uploaded, no function uploads. Before publishing, the text of every sitemap page was compared with production; only guide and tuner pages differed. Live checks: 17 routes return 200, and the embedded tuner passed with a simulated microphone on five guides (the other four passed on the draft).

Not verified: the tuner with a real microphone and instrument, or on a physical phone. The musical content has not been reviewed by a teacher or luthier; the tar, setar and oud tunings most deserve that. Design review was done by an AI reviewer.
