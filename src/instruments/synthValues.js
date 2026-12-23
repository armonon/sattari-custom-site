// How far along its slot each G Funk fader sits for a value, and back again:
// the same curves as the instrument itself.
const TIMES = /^(adsr\.(attack|decay|release)|ar\.|glide)/;
const WIDTH = /^vco[23]\.pw$/;
const clamp = (value) => Math.min(1, Math.max(0, value));

export function toPosition(id, [, low, high], value) {
  if (id === 'vcf.cutoff') return clamp(Math.log(value / 10) / Math.log(2000));
  if (WIDTH.test(id)) return clamp((value - 0.1) / 0.8);
  if (id === 'clock.rate') return clamp(Math.log(1 + value / 0.2) / Math.log(121));
  if (TIMES.test(id)) return clamp(Math.cbrt(value / high));
  return clamp((value - low) / (high - low));
}

export function toValue(id, [, low, high], position) {
  const t = clamp(position);
  if (id === 'vcf.cutoff') return 10 * Math.exp(t * Math.log(2000));
  if (WIDTH.test(id)) return 0.1 + 0.8 * t;
  if (id === 'clock.rate') return 0.2 * (Math.exp(t * Math.log(121)) - 1);
  if (TIMES.test(id)) return t ** 3 * high;
  return low + (high - low) * t;
}

const signed = (value, digits) =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(digits)}`;

export function showValue(id, param, value) {
  if (id === 'vcf.cutoff')
    return value < 1000 ? `${value.toFixed(0)} Hz` : `${(value / 1000).toFixed(1)} kHz`;
  if (id.endsWith('coarse')) return `${signed(value, 1)} semitones`;
  if (id.endsWith('fine')) return `${signed(value, 0)} cents`;
  if (TIMES.test(id))
    return value < 1 ? `${(value * 1000).toFixed(0)} ms` : `${value.toFixed(2)} s`;
  if (id === 'clock.rate') return `${value.toFixed(1)} Hz`;
  if (id === 'output.pan')
    return Math.abs(value) < 0.01
      ? 'Center'
      : `${Math.round(Math.abs(value) * 100)}% ${value < 0 ? 'left' : 'right'}`;
  return `${Math.round(toPosition(id, param, value) * 100)}%`;
}
