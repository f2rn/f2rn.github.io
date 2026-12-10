import * as React from 'react';
import { Link } from 'gatsby';

import type { MapStar } from '../type';

type Props = { star: MapStar };

/** 선택한 글을 지도 아래에 보여주는 카드 */
const PostPreview = ({ star }: Props) => (
  <div
    aria-live="polite"
    className="mx-auto flex w-full max-w-3xl flex-col gap-2 rounded-[20px] bg-surface px-5 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.4)] md:flex-row md:items-center md:justify-between md:gap-4 md:px-7 md:py-5"
  >
    <div className="min-w-0">
      <p className="font-hand text-lg font-bold text-accent-tag">
        {star.date} · {star.label}
      </p>
      <p className="text-lg md:text-2xl">{star.title}</p>
    </div>
    <Link
      to={`/posts/${star.slug}/`}
      className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-fg px-5 text-bg"
    >
      글 읽기 →
    </Link>
  </div>
);

export default PostPreview;
