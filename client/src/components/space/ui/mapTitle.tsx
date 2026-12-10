import * as React from 'react';

import { Link } from 'gatsby';

/** 지도 왼쪽 위의 홈 제목 */
const MapTitle = () => {
  return (
    <header className="flex flex-col items-start gap-1">
      <p className="hidden font-hand text-xl font-bold text-muted md:block">
        오늘의 기록, 차곡차곡
      </p>
      <h1 className="text-[28px] leading-tight text-accent md:text-[44px]">
        #Home
      </h1>
      <p className="hidden text-sm text-muted md:block">
        글 하나가 별 하나, 같은 주제끼리 별자리로 이어져요
      </p>
      <Link
        to="/posts"
        className="inline-flex min-h-11 items-center text-sm underline"
      >
        전체 글 목록 보기
      </Link>
    </header>
  );
};

export default MapTitle;
