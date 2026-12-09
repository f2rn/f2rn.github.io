import * as React from 'react';

import StarPointView from './starPointView';

import type { StarGroup } from './type';

type Props = {
  group: StarGroup;
  selectedSlug: string;
  highlight: boolean;
  onSelect: (slug: string) => void;
};

//
//

/** 별자리 하나: 점선으로 이은 별, 이름 */
const StarGroupView = ({ group, highlight, selectedSlug, onSelect }: Props) => {
  const { label, posts } = group;
  // 별이 3개면 닫힌 삼각형, 아니면 이어지는 선
  const Shape = posts.length === 3 ? 'polygon' : 'polyline';
  const left = Math.min(...posts.map((p) => p.x));
  const top = Math.min(...posts.map((p) => p.y));

  console.log(highlight, 'highlight');

  return (
    <section aria-label={label}>
      <svg
        aria-hidden="true"
        width="1"
        height="1"
        className="pointer-events-none absolute left-0 top-0 overflow-visible"
      >
        <Shape
          points={posts.map((p) => `${p.x},${p.y}`).join(' ')}
          fill="none"
          strokeWidth="2"
          className={highlight ? 'stroke-accent-strong' : 'stroke-tape'}
        />
      </svg>
      <h2
        className={`absolute whitespace-nowrap font-hand text-2xl font-bold ${highlight ? 'text-accent' : 'text-fg'} `}
        style={{ left: left - 40, top: top - 80 }}
      >
        {label}
      </h2>
      <ul>
        {posts.map((post) => (
          <StarPointView
            key={post.slug}
            post={post}
            active={post.slug === selectedSlug}
            highlight={highlight}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </section>
  );
};

export default StarGroupView;
