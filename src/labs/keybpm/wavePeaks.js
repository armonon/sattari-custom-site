// Derive a small display envelope before transferring the PCM to the worker.
// Pool absolute peaks so opposite-polarity stereo channels cannot cancel out.
export function wavePeaks({ left, right }, count = 200) {
  if (!left?.length) return null;
  const bins = [];
  let top = 0;
  for (let i = 0; i < count; i++) {
    const end = Math.floor(((i + 1) * left.length) / count);
    let peak = 0;
    for (let j = Math.floor((i * left.length) / count); j < end; j++) {
      peak = Math.max(peak, Math.abs(left[j]), Math.abs(right?.[j] ?? 0));
    }
    top = Math.max(top, peak);
    bins.push(peak);
  }
  return bins.map((x) => (top ? Math.round(100 * Math.sqrt(x / top)) : 0));
}
