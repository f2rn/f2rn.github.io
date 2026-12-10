import * as React from 'react';

import Star from '../../star';

import type { MapStar } from '../type';

type Props = {
  star: MapStar;
  active: boolean;
  highlight: boolean;
  onSelect: (id: string) => void;
};

/** 지도 위의 별 하나 (글 하나) */
const StarPointView = ({ star, active, highlight, onSelect }: Props) => (
  <li
    className="absolute w-[110px] -translate-x-1/2 -translate-y-6"
    style={{ left: star.x, top: star.y }}
  >
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onSelect(star.id)}
      className="group flex w-full flex-col items-center gap-1"
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full border-2 bg-bg transition-transform group-hover:scale-125 motion-reduce:transition-none ${active ? 'border-accent' : 'border-transparent'}`}
      >
        <Star
          size={active ? 32 : 26}
          className={highlight ? 'text-accent' : 'text-fg'}
        />
      </span>
      <span
        className={`rounded bg-bg/80 px-1 text-sm leading-5 ${active ? 'text-fg' : 'text-muted-raised'}`}
      >
        {/* 제목 맨 앞의 <...> 표시는 지도에서 뺍니다. */}
        {star.title.replace(/^<[^>]+>\s*/, '')}
      </span>
    </button>
  </li>
);

export default StarPointView;
