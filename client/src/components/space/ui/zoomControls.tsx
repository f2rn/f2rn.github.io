import * as React from 'react';

import { MAX_SCALE, MIN_SCALE } from '../utils/viewport';

// + / − 버튼 한 번에 바뀌는 비율
const STEP = 0.2;

const control =
  'flex h-11 min-w-11 items-center justify-center rounded-full bg-surface px-3 hover:bg-surface-raised disabled:cursor-default disabled:text-muted/40';

type Props = {
  scale: number;
  isHome: boolean;
  onZoom: (step: number) => void;
  onReset: () => void;
};

const ZoomControls = ({ scale, isHome, onZoom, onReset }: Props) => (
  <div
    role="group"
    aria-label="지도 보기 조절"
    className="absolute right-2 top-2 z-20 flex flex-col items-center gap-2 md:right-4 md:top-4 md:flex-row"
  >
    <button
      type="button"
      aria-label="확대"
      onClick={() => onZoom(STEP)}
      disabled={scale >= MAX_SCALE}
      className={`${control} md:order-3`}
    >
      +
    </button>
    <span className="hidden w-12 text-center text-sm text-muted md:order-2 md:block">
      {Math.round(scale * 100)}%
    </span>
    <button
      type="button"
      aria-label="축소"
      onClick={() => onZoom(-STEP)}
      disabled={scale <= MIN_SCALE}
      className={`${control} md:order-1`}
    >
      −
    </button>
    <button
      type="button"
      aria-label="처음 위치로"
      onClick={onReset}
      disabled={isHome}
      className={`${control} md:order-4`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="6" />
        <path d="M12 2v8M12 14v8M2 12h8M14 12h8" />
      </svg>
    </button>
  </div>
);

export default ZoomControls;
