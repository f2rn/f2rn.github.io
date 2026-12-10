import type { Point } from './spaceMap/type';
import type { PostMeta } from '../../types';

export type MapPost = PostMeta & Point;

export type Side = 'top' | 'right' | 'bottom' | 'left';

// 지도 위의 별 하나 (글 하나). (x, y)는 별의 가운데입니다.
// label: 이 별이 속한 별자리 이름 (미리보기 카드에 나옵니다)
export type MapStar = MapPost & { id: string; path: string; label: string };

// 지도 위의 폴더·주제 글자 하나. (x, y)는 글자의 가운데입니다.
export type MapLabel = {
  id: string;
  text: string;
  x: number;
  y: number;
  halfWidth: number;
};

// 별·글자 사이의 선 하나. from/to는 선이 닿는 자리이고, side는 선이 나가는 방향입니다.
export type MapLink = {
  id: string;
  fromId: string;
  toId: string;
  from: Point;
  to: Point;
  fromSide: Side;
  toSide: Side;
  solid: boolean;
};

export type SpaceMapData = {
  stars: MapStar[];
  labels: MapLabel[];
  links: MapLink[];
};
