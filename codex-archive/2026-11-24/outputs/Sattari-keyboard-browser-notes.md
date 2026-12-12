# Sattari actual result: keyboard browser qualification

The successful Operator attempt `f2d194b8-5e0c-45dc-b1e4-967a0a7a1639` passed **three browser checks** in Chrome on this MacBook, using its actual `StemPlayer.jsx` and two local WAV fixtures.

| Check | Observed result |
|---|---|
| Home on the Drums level slider | Drums moved from 1 to its native minimum 0; playback stayed at 8 seconds. |
| Home on the Play button | The button retained focus; playback stayed at 8 seconds. |
| Home on the page body | Playback reset from 8 seconds to 0; Drums stayed at 0. |

The component harness built successfully into the attempt’s ignored `dist/operator-review`: **8 files, 6,562,828 bytes**. The task-only harness was outside project source. Build sandboxing denied network and source/dependency writes. The managed preview’s existing size and network restrictions remained unchanged.

Source fingerprint before build, after build and after browser checks remained `d0f29dd93c176859b4b53205b91c6f5cd07d024191fa99f34537f95543c0d271`. The immutable keyboard test SHA256 remained `39988f289dda945b9328cf826f158f34776903419c09ff67433ca17c1bfdd0f8`. The actual imported component SHA256 was `182ad433e9726ed0f26cc7b4e6a364b7a9260d5ed1ea20d387194aced31fa9e6`.

This qualifies the targeted keyboard fix only. Full separator inference, beat-grid/time-stretch workers, phone access and remote preview routing remain separate gates. The full app build exceeds preview bounds and depends on a blocked external model. Review remains pending; nothing was accepted, merged or published.

The full-page screenshot shows native controls after Home with the transport still at eight seconds. The JSON evidence records the later page-body reset to zero. Preview bootstrap credentials are omitted.

![Actual component after native-control Home](Sattari-native-control-Home.jpg)
