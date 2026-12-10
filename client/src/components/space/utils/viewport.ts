import type { Point } from '../type';

// 지도를 보는 화면의 상태: 어디로 옮겼고(x, y), 얼마나 확대했는지(scale)
export type View = { x: number; y: number; scale: number };

export const MIN_SCALE = 0.4;
export const MAX_SCALE = 2;

const DRAG_MARGIN = 100; // 끌어서 갈 수 있는 곳은 가장 바깥 점에서 이만큼까지

export const DRAG_THRESHOLD = 6; // 손가락이 이만큼 움직여야 클릭이 아니라 드래그로 봅니다

const between = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const move = (view: View, dx: number, dy: number): View => ({
  ...view,
  x: view.x + dx,
  y: view.y + dy,
});

export const zoomAt = (view: View, factor: number, anchor: Point): View => {
  const scale = between(view.scale * factor, MIN_SCALE, MAX_SCALE);
  const ratio = scale / view.scale;
  return {
    x: anchor.x - (anchor.x - view.x) * ratio,
    y: anchor.y - (anchor.y - view.y) * ratio,
    scale,
  };
};

/** points(별·글자)의 바깥으로 너무 멀리 나가지 못하게 합니다. */
export const clamp = ({ x, y, scale }: View, points: Point[]): View => {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return {
    x: between(
      x,
      -(Math.max(...xs) + DRAG_MARGIN) * scale,
      -(Math.min(...xs) - DRAG_MARGIN) * scale,
    ),
    y: between(
      y,
      -(Math.max(...ys) + DRAG_MARGIN) * scale,
      -(Math.min(...ys) - DRAG_MARGIN) * scale,
    ),
    scale,
  };
};

export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export const middle = (a: Point, b: Point): Point => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

type Rect = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;

const REVEAL_GAP = 16;

const inset = (start: number, end: number, min: number, max: number) => {
  if (start < min) return min - start + REVEAL_GAP;
  if (end > max) return max - end - REVEAL_GAP;
  return 0;
};

export const revealShift = (
  target: Rect,
  area: Rect,
  bottomReserve: number,
): Point => ({
  x: inset(target.left, target.right, area.left, area.right),
  y: inset(target.top, target.bottom, area.top, area.bottom - bottomReserve),
});
