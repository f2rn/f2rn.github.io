import * as React from 'react';

import { distance, DRAG_THRESHOLD, middle } from '../utils/viewport';

import type { Point } from '../type';

type Handlers = {
  onPan: (dx: number, dy: number) => void;
  onPinch: (factor: number, anchor: Point, shift: Point) => void;
};

const positionOf = (e: React.PointerEvent): Point => ({
  x: e.clientX,
  y: e.clientY,
});

// 화면 좌표를 element의 가운데가 (0, 0)인 좌표로 바꿉니다.
const toCenter = (point: Point, element: Element): Point => {
  const box = element.getBoundingClientRect();
  return {
    x: point.x - box.left - box.width / 2,
    y: point.y - box.top - box.height / 2,
  };
};

/** "손가락(마우스)이 어떻게 움직였나"를 해석합니다. 지도는 몰라도 됩니다. */
const useDragGesture = ({ onPan, onPinch }: Handlers) => {
  const pointers = React.useRef(new Map<number, Point>());
  const start = React.useRef<Point>({ x: 0, y: 0 });

  const dragged = React.useRef(false);

  const [dragging, setDragging] = React.useState(false);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return; // 마우스 좌클릭이 아닐 경우

    if (e.isPrimary) {
      // 손가락 드래그 시 첫번째 클릭 이벤트 개체
      pointers.current.clear();
      dragged.current = false;
      start.current = positionOf(e);
    }
    pointers.current.set(e.pointerId, positionOf(e));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) setDragging(false);
  };

  const isDrag = (e: React.PointerEvent) => {
    if (dragged.current) return true;

    const oneFinger = pointers.current.size < 2;
    if (oneFinger && distance(positionOf(e), start.current) < DRAG_THRESHOLD) {
      return false;
    }

    dragged.current = true;
    // 드래그가 시작된 뒤에만 포인터를 붙잡아야 별 클릭이 정상 동작해요.
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    return true;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const before = pointers.current.get(e.pointerId);
    if (!before) return; // 누르지 않은 상태

    if (e.pointerType === 'mouse' && e.buttons === 0) return onPointerUp(e); // 마우스 좌클릭이 아닌 경우
    if (!isDrag(e)) return;

    const now = positionOf(e);

    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1]; // 여러 포인트에서 클릭하고 있는 경우 찾기
    pointers.current.set(e.pointerId, now);

    // 한 손가락일 경우
    if (!other) {
      onPan(now.x - before.x, now.y - before.y); // 이동
      return;
    }

    // 두 손가락일 경우 확대
    const from = toCenter(middle(before, other), e.currentTarget);
    const to = toCenter(middle(now, other), e.currentTarget);
    const factor = distance(now, other) / (distance(before, other) || 1);

    onPinch(factor, from, { x: to.x - from.x, y: to.y - from.y });
  };

  // 드래그를 끝낸 직후의 클릭은 무시합니다.
  const onClickCapture = (e: React.MouseEvent) => {
    // e.detail === 0 은 키보드로 누른 경우
    if (dragged.current && e.detail !== 0) {
      e.preventDefault();
      e.stopPropagation();
    }
    dragged.current = false;
  };

  return {
    dragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onClickCapture,
    },
  };
};

export default useDragGesture;
