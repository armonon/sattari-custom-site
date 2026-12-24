Home page local section: service facts, slim studio strip, Find us map

Published https://sattarimusic.com

Deployment: 6b2c4aeea728defbab7d9a87
Rollback deployment: 6b2c432e053474ffe1f42c5a
Source: branch claude/affectionate-keller-m67jwo, main 53f8dc0 (PR60) merged in.

In "More than a music store.": each local service shows a key fact (what it covers or its hourly price); the studio booking bar is a one-line strip with the same hours, prices and "Arrange a session" link; a new Find us panel carries the address, the appointment note, directions, the phone number and an embedded Google map, replacing the address row.

Held until PR60 was pushed: the previous live deploy came from source that was not on GitHub yet, and publishing earlier would have dropped its free plugin downloads section. After merging, the built home page had the same sections in the same order as the live one; the only heading differences were the booking heading (removed) and the Find us heading (added).

Verification: 43 component and home page test files pass, lint passes, guarded production build with the live catalog. Manifest-preserving overlay with backend reuse: 441 files uploaded, no function uploads; 25 function digests and settings and 4 schedules match the previous deploy. Live checks: 6 routes return 200, inventory responds, the home page serves the strip, the map embed and the free plugins section, with no page errors; the strip is about 64 px tall at 1280 px wide.

Not verified: the Google map rendering itself (the test browser cannot load Google) and the section on a real phone.
