import type { Point, Side } from '../type';

/** point에서 side 방향으로 distance만큼 떨어진 자리 */
export const shift = (point: Point, side: Side, distance: number): Point => {
  switch (side) {
    case 'top':
      return { x: point.x, y: point.y - distance };
    case 'bottom':
      return { x: point.x, y: point.y + distance };
    case 'left':
      return { x: point.x - distance, y: point.y };
    default:
      return { x: point.x + distance, y: point.y };
  }
};

/** from에서 봤을 때 to가 있는 쪽 */
export const facing = (from: Point, to: Point): Side =>
  Math.abs(to.x - from.x) > Math.abs(to.y - from.y)
    ? to.x > from.x
      ? 'right'
      : 'left'
    : to.y > from.y
      ? 'bottom'
      : 'top';
