import { describe, expect, it } from 'vitest';
import { capturedSourceTracks, withCapturedTake } from './useCapture';
import { audioClip, audioTrack, arrangementSchedule } from '../../utils/arrangementModel';

function takeFixture() {
  const safety = { ...audioTrack('Master safety'), role: 'reference', captureId: 'sources' };
  safety.clips.push(audioClip('safety-pcm', 'Safety', 8, 4));
  const deck = { ...audioTrack('Deck A · performed'), captureId: 'sources' };
  deck.clips.push(audioClip('deck-pcm', 'Deck A', 8, 4));
  const input = {
    ...audioTrack('Mic / input · editable source'),
    captureId: 'sources',
    replayInput: 'microphoneRaw',
    keepEmpty: true,
  };
  const tracks = [safety, deck, input];
  const track = { ...audioTrack('Recorded mix · Take 1'), role: 'reference' };
  track.clips.push(audioClip('compressed-mix', 'Take 1', 8.2, 4));
  return {
    tracks,
    sourceTracks: capturedSourceTracks(tracks, 'Take 1', true),
    blob: {},
    reference: { track, duration: 8.2 },
    capture: { id: 'take-1', timelineStart: 4, duration: 8, events: [] },
  };
}

describe('capture presentation and scheduled output', () => {
  it('puts one printed mix before retained technical lanes without duplicating audible audio', () => {
    const take = takeFixture();
    const original = structuredClone(take);
    const result = withCapturedTake({ tracks: [], captures: [] }, take);
    expect(result.tracks.map((track) => track.id)).toEqual([
      take.reference.track.id,
      ...take.tracks.map((track) => track.id),
    ]);
    expect(result.tracks.slice(1).map((track) => track.name)).toEqual([
      'Safety backup · Master safety · Take 1',
      'Source · Deck A · performed · Take 1',
      'Source · Mic / input · editable source · Take 1',
    ]);
    expect(result.tracks.slice(1).every((track) => track.muted && track.offline)).toBe(true);
    expect(result.tracks.slice(1).map((track) => track.clips)).toEqual(
      take.tracks.map((track) => track.clips)
    );
    expect(result.tracks[3]).toMatchObject({ keepEmpty: true, replayInput: 'microphoneRaw' });
    const scheduled = arrangementSchedule(result);
    expect(scheduled).toHaveLength(1);
    expect(scheduled[0]).toMatchObject({
      track: { role: 'reference' },
      clip: { assetId: 'compressed-mix' },
      delay: 4,
      duration: 8.2,
    });
    expect(result.captures[0]).toEqual(take.capture);
    expect(take).toEqual(original);
  });

  it('uses only the safety mix for source-only capture into an empty arrangement', () => {
    const take = takeFixture();
    const result = withCapturedTake(
      { tracks: [], captures: [] },
      {
        ...take,
        blob: null,
        reference: null,
        sourceTracks: capturedSourceTracks(take.tracks, 'Take 1', false),
      }
    );
    expect(result.tracks[0].name).toBe('Recorded mix (safety) · Master safety · Take 1');
    expect(arrangementSchedule(result).map(({ clip }) => clip.assetId)).toEqual(['safety-pcm']);
    expect(arrangementSchedule(result)[0]).toMatchObject({ delay: 4, duration: 8 });
  });

  it('keeps an existing editable mix audible and the new print muted', () => {
    const take = takeFixture();
    const existing = audioTrack('Arrangement');
    existing.clips.push(audioClip('existing-pcm', 'Arrangement', 12));
    const result = withCapturedTake({ tracks: [existing], captures: [] }, take);
    expect(result.tracks[0]).toBe(existing);
    expect(result.tracks[1]).toMatchObject({ id: take.reference.track.id, muted: true });
    expect(arrangementSchedule(result).map(({ clip }) => clip.assetId)).toEqual(['existing-pcm']);
  });

  it('mutes the prior printed take when the new printed mix is added', () => {
    const take = takeFixture();
    const previous = { ...audioTrack('Previous take'), role: 'reference' };
    previous.clips.push(audioClip('previous-mix', 'Previous take', 5));
    const result = withCapturedTake({ tracks: [previous], captures: [] }, take);
    expect(result.tracks[0]).toMatchObject({ muted: true });
    expect(arrangementSchedule(result).map(({ clip }) => clip.assetId)).toEqual(['compressed-mix']);
    expect(previous.muted).toBe(false);
  });

  it('retains all source media without enabling it when the saved mix cannot decode', () => {
    const take = takeFixture();
    const result = withCapturedTake({ tracks: [], captures: [] }, { ...take, reference: null });
    expect(result.tracks).toEqual(take.sourceTracks);
    expect(result.captures).toEqual([take.capture]);
    expect(arrangementSchedule(result)).toEqual([]);
  });
});

describe('finished capture timeline', () => {
  it.each([0.312, 15.2])(
    'preserves the source/event clock independently of reference duration %s',
    (duration) => {
      const event = { type: 'transport', time: 14.9, deckId: 'D' };
      const capture = { assetId: 'new-master', duration: 15, events: [event] };
      const previous = { assetId: 'previous-master', duration: 9, events: [] };
      const project = { tracks: [], captures: [previous] };
      const reference = {
        duration,
        track: { id: 'master', role: 'reference', clips: [{ duration }] },
      };
      const result = withCapturedTake(project, { blob: {}, sourceTracks: [], capture, reference });
      expect(result.captures).toEqual([previous, capture]);
      expect(result.captures[1].events[0].time).toBeLessThanOrEqual(result.captures[1].duration);
      expect(result.tracks[0].clips[0].duration).toBe(duration);
      expect(project).toEqual({ tracks: [], captures: [previous] });
    }
  );
});
