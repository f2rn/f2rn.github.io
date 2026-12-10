import * as React from 'react';

import { clamp, move, revealShift, zoomAt, type View } from '../utils/viewport';

import type { Point } from '../type';

const DEFAULT_SCALE = 1;

const ORIGIN: View = { x: 0, y: 0, scale: DEFAULT_SCALE };

// 지도가 화면에 다 들어오는지 볼 때, 양옆 가장자리에 남겨 둘 여유
const STAR_HALF_WIDTH = 60;

// 화면 아래를 덮고 있는 미리보기 카드의 높이 (이 아래로는 별이 가려지지 않게 합니다)
const PREVIEW_HEIGHT = 150;

/**
 * 지도를 보는 화면(view)의 상태.
 * points는 지도 위의 모든 점(별·글자)으로, 이 범위 밖으로는 끌고 나갈 수 없습니다.
 * focus는 지도가 화면보다 넓을 때 처음에 가운데에 둘 점입니다.
 */
const useMapView = (
  viewportRef: React.RefObject<HTMLDivElement>,
  points: Point[],
  focus: Point,
) => {
  const [view, setView] = React.useState(ORIGIN);
  const [home, setHome] = React.useState(ORIGIN);

  React.useEffect(() => {
    const box = viewportRef.current?.getBoundingClientRect();
    if (!box) return;

    const fits = points.every(
      (point) => Math.abs(point.x) + STAR_HALF_WIDTH <= box.width / 2,
    );
    const first = fits
      ? ORIGIN
      : { x: -focus.x, y: -focus.y, scale: DEFAULT_SCALE };
    setHome(first);
    setView(first);
  }, []);

  const pan = (dx: number, dy: number) =>
    setView((v) => clamp(move(v, dx, dy), points));

  /** anchor를 기준으로 확대·축소한 뒤, shift만큼 옮깁니다. */
  const zoom = (factor: number, anchor: Point, shift: Point = { x: 0, y: 0 }) =>
    setView((v) =>
      clamp(move(zoomAt(v, factor, anchor), shift.x, shift.y), points),
    );

  /** 확대 비율을 step만큼 더합니다. (+, − 버튼) */
  const zoomStep = (step: number) =>
    setView((v) =>
      clamp(zoomAt(v, (v.scale + step) / v.scale, { x: 0, y: 0 }), points),
    );

  const reset = () => setView(home);

  // 키보드로 이동하다가 화면 밖의 별에 도착하면, 보이도록 지도를 옮겨요.
  const reveal = (event: React.FocusEvent) => {
    const target = event.target as HTMLElement;

    const box = viewportRef.current?.getBoundingClientRect();
    if (!box || !target.matches(':focus-visible')) return;

    const { x, y } = revealShift(
      target.getBoundingClientRect(),
      box,
      PREVIEW_HEIGHT,
    );
    if (x || y) setView((v) => move(v, x, y));
  };

  const isHome =
    view.x === home.x && view.y === home.y && view.scale === home.scale;

  return { view, isHome, pan, zoom, zoomStep, reset, reveal };
};

export default useMapView;
