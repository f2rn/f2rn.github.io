import * as React from 'react';

import type { MapStar } from './type';

/** 어떤 글(별)이 선택되어 있는지 관리합니다. */
const useSelectedPost = (stars: MapStar[]) => {
  const latest = [...stars].sort((a, b) => b.date.localeCompare(a.date))[0];

  const [selected, select] = React.useState(latest?.slug ?? '');
  const current = stars.find((star) => star.slug === selected) ?? latest;

  return { latest, current, select };
};

export default useSelectedPost;
