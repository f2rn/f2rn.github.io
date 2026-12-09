import type { Point } from './spaceMap/type';
import type { PostMeta } from '../../types';

export type MapPost = PostMeta & Point;

// parent: 마지막 폴더의 상위 경로 (예: 'tryhackme'). 없으면 빈 문자열입니다.
export type StarGroup = {
  key: string;
  label: string;
  parent: string;
  posts: MapPost[];
};

// 지도에 놓이는 폴더 글자 하나. (x, y)는 글자의 오른쪽 끝 가운데입니다.
// targets: 이 폴더 바로 아래 항목(하위 폴더 또는 별자리 제목)의 왼쪽 가운데
export type ParentNode = {
  path: string;
  label: string;
  x: number;
  y: number;
  width: number;
  targets: Point[];
};
