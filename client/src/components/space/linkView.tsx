import * as React from 'react';

import type { MapLink, Side } from './type';
import type { Point } from './spaceMap/type';

type Props = { links: MapLink[]; active: Set<string> };

// 선이 나가는 방향으로 얼마나 뻗어 나갈지 (가까우면 짧게, 멀면 길게)
const reach = (a: Point, b: Point) =>
  Math.min(220, Math.max(30, Math.hypot(a.x - b.x, a.y - b.y) * 0.4));

const lead = (point: Point, side: Side, length: number): Point => {
  switch (side) {
    case 'top':
      return { x: point.x, y: point.y - length };
    case 'bottom':
      return { x: point.x, y: point.y + length };
    case 'left':
      return { x: point.x - length, y: point.y };
    default:
      return { x: point.x + length, y: point.y };
  }
};

// Obsidian 캔버스처럼, 나가는 방향으로 부드럽게 휘어지는 선
const toPath = ({ from, to, fromSide, toSide }: MapLink) => {
  const length = reach(from, to);
  const a = lead(from, fromSide, length);
  const b = lead(to, toSide, length);
  return `M ${from.x} ${from.y} C ${a.x} ${a.y}, ${b.x} ${b.y}, ${to.x} ${to.y}`;
};

/** 캔버스의 연결선 전부. 선택한 별자리의 선만 강조합니다. */
const LinkView = ({ links, active }: Props) => (
  <svg
    aria-hidden="true"
    width="1"
    height="1"
    className="pointer-events-none absolute left-0 top-0 overflow-visible"
  >
    {links.map((link) => (
      <path
        key={link.id}
        d={toPath(link)}
        fill="none"
        strokeWidth="2"
        strokeDasharray={link.solid ? undefined : '6 6'}
        className={active.has(link.id) ? 'stroke-accent-strong' : 'stroke-tape'}
      />
    ))}
  </svg>
);

export default LinkView;
