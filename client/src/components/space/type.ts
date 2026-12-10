import type { PostMeta } from '../../types';

export type Point = { x: number; y: number };

export type Side = 'top' | 'right' | 'bottom' | 'left';

export type PostEntry = { path: string; meta: PostMeta };

export type MapStar = PostMeta &
  Point & { id: string; path: string; label: string };

export type MapLabel = {
  id: string;
  text: string;
  x: number;
  y: number;
  halfWidth: number;
};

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

export interface CanvasNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'text' | 'file' | 'link' | 'group';
  file?: string;
  text?: string;
  url?: string;
  color?: string;
}

export interface CanvasEdge {
  id: string;
  fromNode: string;
  toNode: string;
  fromSide?: Side;
  toSide?: Side;
  label?: string;
  color?: string;
}

export type CanvasData = { nodes: CanvasNode[]; edges: CanvasEdge[] };
