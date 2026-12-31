import { memo } from 'react';

// Two banks of curved lines frame the drop target. These are decorative,
// distinct from the recording's measured envelope in the player.
export const KeyWave = memo(function KeyWave() {
  return (
    <svg
      className="kb-ribbons"
      aria-hidden="true"
      viewBox="0 0 1100 320"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="kb-silk">
          <stop stopColor="#fc9b39" />
          <stop offset=".14" stopColor="#ffdf95" />
          <stop offset=".36" stopColor="#d97d2d" stopOpacity="0" />
          <stop offset=".64" stopColor="#ce752b" stopOpacity="0" />
          <stop offset=".86" stopColor="#ffe1a1" />
          <stop offset="1" stopColor="#ef9439" />
        </linearGradient>
      </defs>
      {Array.from({ length: 43 }, (_, i) => {
        const u = i / 42;
        return (
          <path
            key={i}
            fill="none"
            stroke="url(#kb-silk)"
            strokeWidth={i % 14 === 0 ? 1.7 : 0.9}
            opacity={0.32 + 0.5 * u}
            d={`M-20 ${75 + u * 165} C 96 ${392 - u * 323}, 122 ${-58 + u * 195}, 232 ${127 + u * 57} S 355 ${137 - 80 * u}, 500 160 M600 160 C728 ${230 - 115 * u},794 ${75 + 130 * u},890 ${196 - 61 * u} S1010 ${-110 + u * 408},1120 ${183 + u * 84}`}
          />
        );
      })}
    </svg>
  );
});
