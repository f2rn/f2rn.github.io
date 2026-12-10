import * as React from 'react';

import type { MapStar } from '../type';

// 가장 최근 글. 날짜가 같으면 앞에 있는 별을 씁니다.
const latestOf = (stars: MapStar[]) =>
  stars.reduce<MapStar | undefined>(
    (latest, star) =>
      latest && latest.date.localeCompare(star.date) >= 0 ? latest : star,
    undefined,
  );

/** 어떤 별(글)이 선택되어 있는지 관리합니다. 처음에는 가장 최근 글입니다. */
const useSelectedStar = (stars: MapStar[]) => {
  const latest = latestOf(stars);

  const [selectedId, select] = React.useState(latest?.id ?? '');
  const current = stars.find((star) => star.id === selectedId) ?? latest;

  return { latest, current, select };
};

export default useSelectedStar;
