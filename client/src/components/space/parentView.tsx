import * as React from 'react';

import type { ParentNode } from './type';

type Props = { node: ParentNode };

/** 폴더 이름 하나와, 아래 항목으로 이어지는 점선 */
const ParentView = ({ node }: Props) => (
  <section aria-label={node.label}>
    <svg
      aria-hidden="true"
      width="1"
      height="1"
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
    >
      {node.targets.map((target) => (
        <line
          key={`${target.x},${target.y}`}
          x1={node.x + 12}
          y1={node.y}
          x2={target.x - 8}
          y2={target.y}
          strokeWidth="2"
          strokeDasharray="6 6"
          className="stroke-tape"
        />
      ))}
    </svg>
    <h2
      className="absolute -translate-x-full -translate-y-1/2 whitespace-nowrap font-hand text-3xl font-bold text-muted"
      style={{ left: node.x, top: node.y }}
    >
      {node.label}
    </h2>
  </section>
);

export default ParentView;
