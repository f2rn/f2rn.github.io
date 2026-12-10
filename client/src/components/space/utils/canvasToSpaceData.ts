import type {
  CanvasData,
  MapLabel,
  MapLink,
  MapStar,
  Point,
  PostEntry,
  SpaceMapData,
} from '../type';

import { anchor, Box, labelBox, STAR_BOX } from './calBoxLayout';

import { facing } from './calGeometry';

import { toLabel } from './label';

// 선이 닿을 자리를 계산하기 위한, 지도 위 물체의 자리와 범위
type Item = { id: string; kind: 'star' | 'label'; center: Point; box: Box };

// 맥(APFS)은 한글 파일 이름을 자모로 풀어 쓸 수 있어서, 비교 전에 같은 꼴로 맞춥니다.
const normalize = (path: string) => path.normalize('NFC');

// 캔버스 글 상자의 첫 줄만 씁니다. ("# dev" → "dev")
const firstLine = (text = '') =>
  (text.split('\n').find((line) => line.trim()) ?? '')
    .replace(/^#+\s*/, '')
    .trim();

const centerOf = (node: CanvasNode): Point => ({
  x: node.x + (node.width ?? 0) / 2,
  y: node.y + (node.height ?? 0) / 2,
});

// ───────── 상자 → 글자 / 별 ─────────

/** text 상자 → 폴더·주제 글자. 내용이 비었으면 null */
const toMapLabel = (node: CanvasNode): MapLabel | null => {
  if (node.type !== 'text') return null;

  const text = firstLine(node.text);
  if (!text) return null;

  return {
    id: node.id,
    text,
    ...centerOf(node),
    halfWidth: labelBox(text).halfWidth,
  };
};

/** 캔버스의 경로(posts/…)가 글의 경로(…)로 끝나는 글을 찾는 함수 */
const postFinder = (posts: PostEntry[]) => {
  const entries = posts.map((post) => ({
    post,
    path: normalize(post.path),
  }));

  return (file: string) =>
    entries.find(({ path }) => file === path || file.endsWith(`/${path}`))
      ?.post;
};

/** file 상자 → 별. 글이 없으면(지워졌거나 아직 글이 아닌 파일) null */
const toMapStar = (
  node: CanvasNode,
  findPost: (file: string) => PostEntry | undefined,
): MapStar | null => {
  if (node.type !== 'file' || !node.file) return null;

  const file = normalize(node.file);
  const post = findPost(file);
  if (!post) return null;

  const folders = file.split('/').slice(0, -1);
  return {
    ...post.meta,
    ...centerOf(node),
    id: node.id,
    path: file,
    label: toLabel(folders[folders.length - 1] ?? ''),
  };
};

// ───────── 연결선 ─────────

const toLink = (edge: CanvasEdge, items: Map<string, Item>): MapLink | null => {
  const from = items.get(edge.fromNode);
  const to = items.get(edge.toNode);
  if (!from || !to) return null; // 글이 없어서 그릴 수 없는 별과 이어진 선

  // 캔버스에 방향(fromSide/toSide)이 없으면, 상대가 있는 쪽을 씁니다.
  const fromSide = edge.fromSide ?? facing(from.center, to.center);
  const toSide = edge.toSide ?? facing(to.center, from.center);

  return {
    id: edge.id,
    fromId: from.id,
    toId: to.id,
    from: anchor(from.center, from.box, fromSide),
    to: anchor(to.center, to.box, toSide),
    fromSide,
    toSide,
    // 별과 별을 잇는 선은 실선, 폴더 글자에서 나오는 선은 점선
    solid: from.kind === 'star' && to.kind === 'star',
  };
};

// ───────── 캔버스 → 지도 ─────────

/**
 * 캔버스의 좌표를 그대로 지도에 옮깁니다.
 * - file 상자 → 별 (글 하나). 상자의 가운데가 별의 자리입니다.
 * - text 상자 → 폴더·주제 글자
 * - 연결선 → 별과 글자를 잇는 선
 */
export const toSpaceMap = (
  canvas: CanvasData,
  posts: PostEntry[],
): SpaceMapData => {
  const findPost = postFinder(posts);

  const items = new Map<string, Item>();
  const labels: MapLabel[] = [];
  const stars: MapStar[] = [];

  canvas.nodes.forEach((node) => {
    const label = toMapLabel(node);
    if (label) {
      labels.push(label);
      items.set(label.id, {
        id: label.id,
        kind: 'label',
        center: label,
        box: labelBox(label.text).box,
      });
      return;
    }

    const star = toMapStar(node, findPost);
    if (star) {
      stars.push(star);
      items.set(star.id, {
        id: star.id,
        kind: 'star',
        center: star,
        box: STAR_BOX,
      });
    }
  });

  const links = canvas.edges.flatMap((edge) => toLink(edge, items) ?? []);

  return {
    stars: nameStars(stars, labels, links).sort(byPath),
    labels,
    links,
  };
};

const byPath = (a: MapStar, b: MapStar) =>
  a.path.localeCompare(b.path, 'en', { numeric: true });

const nameStars = (
  stars: MapStar[],
  labels: MapLabel[],
  links: MapLink[],
): MapStar[] => {
  const textOf = new Map(labels.map(({ id, text }) => [id, text]));

  return stars.map((star) => {
    for (const { fromId, toId } of links) {
      const other =
        fromId === star.id ? toId : toId === star.id ? fromId : undefined;
      const named = other && textOf.get(other);
      if (named) return { ...star, label: named };
    }
    return star;
  });
};

export const toBounds = ({ stars, labels }: SpaceMapData): Point[] => [
  ...stars,
  ...labels.flatMap(({ x, y, halfWidth }) => [
    { x: x - halfWidth, y },
    { x: x + halfWidth, y },
  ]),
];
