import * as React from 'react';

import useViews from '../hooks/useViews';

type Props = { slug: string; className?: string };

/** "조회 1,234" 표시. 불러오기 전이나 실패했을 때는 숫자 대신 –를 보여줍니다. */
const ViewCount = ({ slug, className }: Props) => {
  const { data } = useViews(slug);

  return (
    <span className={className}>
      조회 {data === undefined ? '–' : data.toLocaleString('ko-KR')}
    </span>
  );
};

export default ViewCount;
