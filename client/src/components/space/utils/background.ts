import type * as React from 'react';

import type { View } from './viewport';

// 지도 뒤에 깔리는 별 무늬. 지도를 옮기고 확대하는 대로 같이 움직입니다.
const TILE = 320;
const DOTS = [
  [23, 41],
  [97, 12],
  [171, 77],
  [262, 33],
  [301, 118],
  [58, 139],
  [137, 168],
  [226, 151],
  [14, 228],
  [101, 261],
  [189, 233],
  [281, 249],
  [239, 301],
  [62, 307],
];

const IMAGE = DOTS.map(
  ([x, y]) =>
    `radial-gradient(circle at ${x}px ${y}px, #4A5262 1.5px, transparent 2px)`,
).join(', ');

export const backgroundStyle = ({
  x,
  y,
  scale,
}: View): React.CSSProperties => ({
  backgroundImage: IMAGE,
  backgroundSize: `${TILE * scale}px ${TILE * scale}px`,
  backgroundPosition: `calc(50% + ${x}px) calc(50% + ${y}px)`,
});
