// 화면에 놓일 크기(어림값). 캔버스 좌표는 상자 기준이라, 선이 닿을 자리를 계산하려면 필요합니다.
import { shift } from './calGeometry';

import type { Point, Side } from '../type';

export type Box = Record<Side, number>; /** 가운데에서 각 방향 끝까지의 거리 */

const FONT = 24; // 폴더 글자(text-2xl)의 글자 크기

const PAD = 10; // 글자 끝에서 선이 시작되기까지의 여백

// 별 하나가 차지하는 범위. (starPointView의 크기와 맞춘 값입니다)
export const STAR_BOX: Box = { left: 36, right: 36, top: 30, bottom: 56 };

// 한글 같은 넓은 글자는 한 글자 FONT, 영문·숫자는 절반으로 어림합니다.
const textWidth = (text: string) =>
  [...text].reduce(
    (sum, char) =>
      sum + ((char.codePointAt(0) ?? 0) > 0x2e80 ? FONT : FONT / 2),
    0,
  );

/** 폴더 글자의 가로 반폭(여백 포함)과 차지하는 범위 */
export const labelBox = (text: string) => {
  const halfWidth = textWidth(text) / 2 + PAD;
  const box: Box = {
    left: halfWidth,
    right: halfWidth,
    top: FONT,
    bottom: FONT,
  };
  return { halfWidth, box };
};

/** 가운데(center)에 놓인 상자의 side쪽 끝 */
export const anchor = (center: Point, box: Box, side: Side): Point =>
  shift(center, side, box[side]);
