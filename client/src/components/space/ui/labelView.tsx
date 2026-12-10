import * as React from 'react';

import type { MapLabel } from '../type';

type Props = { label: MapLabel; highlight: boolean };

/** 캔버스의 글자 상자 하나 (폴더·주제 이름) */
const LabelView = ({ label, highlight }: Props) => (
  <h2
    className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-hand text-2xl font-bold ${highlight ? 'text-accent' : 'text-muted'}`}
    style={{ left: label.x, top: label.y }}
  >
    {label.text}
  </h2>
);

export default LabelView;
