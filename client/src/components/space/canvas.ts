import { toLabel } from './label';

import type { PostMeta } from '../../types';
import type { Point } from './spaceMap/type';
import type { MapLabel, MapLink, MapStar, Side, SpaceMapData } from './type';

// ───────── Obsidian Canvas(JSON Canvas) 파일 모양 ─────────
// 쓰는 필드만 적었습니다. 나머지(color, label 등)는 무시합니다.

interface CanvasNode {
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

interface CanvasEdge {
  id: string;
  fromNode: string;
  toNode: string;
  fromSide?: 'top' | 'right' | 'bottom' | 'left';
  toSide?: 'top' | 'right' | 'bottom' | 'left';
  label?: string;
  color?: string;
}

export type CanvasData = { nodes: CanvasNode[]; edges: CanvasEdge[] };

/** 글 하나. path는 content/posts 기준 경로 (예: tryhackme/phishing_analysis/1_xxx.md) */
export type PostEntry = { path: string; meta: PostMeta };

// ───────── 화면에 놓일 크기(어림값) ─────────

// 폴더 글자(text-2xl)의 글자 크기
const FONT = 24;
// 글자 끝에서 선이 시작되기까지의 여백
const PAD = 10;
// 별 하나가 차지하는 범위. (starPointView의 크기와 맞춘 값입니다)
const STAR_BOX = { left: 36, right: 36, top: 30, bottom: 56 };

// 한글 같은 넓은 글자는 한 글자 FONT, 영문·숫자는 절반으로 어림합니다.
const textWidth = (text: string) =>
  [...text].reduce(
    (sum, char) =>
      sum + ((char.codePointAt(0) ?? 0) > 0x2e80 ? FONT : FONT / 2),
    0,
  );

// 맥(APFS)은 한글 파일 이름을 자모로 풀어 쓸 수 있어서, 비교 전에 같은 꼴로 맞춥니다.
const normalize = (path: string) => path.normalize('NFC');

// 캔버스 글 상자의 첫 줄만 씁니다. ("# dev" → "dev")
const firstLine = (text = '') =>
  (text.split('\n').find((line) => line.trim()) ?? '')
    .replace(/^#+\s*/, '')
    .trim();

// ───────── 연결선 ─────────

type Box = { left: number; right: number; top: number; bottom: number };
type Item = { id: string; kind: 'star' | 'label'; center: Point; box: Box };

const anchor = ({ center, box }: Item, side: Side): Point => {
  switch (side) {
    case 'top':
      return { x: center.x, y: center.y - box.top };
    case 'bottom':
      return { x: center.x, y: center.y + box.bottom };
    case 'left':
      return { x: center.x - box.left, y: center.y };
    default:
      return { x: center.x + box.right, y: center.y };
  }
};

// 캔버스에 방향(fromSide/toSide)이 없으면, 상대가 있는 쪽을 씁니다.
const facing = (from: Point, to: Point): Side =>
  Math.abs(to.x - from.x) > Math.abs(to.y - from.y)
    ? to.x > from.x
      ? 'right'
      : 'left'
    : to.y > from.y
      ? 'bottom'
      : 'top';

const toLink = (edge: CanvasEdge, items: Map<string, Item>): MapLink | null => {
  const from = items.get(edge.fromNode);
  const to = items.get(edge.toNode);
  if (!from || !to) return null; // 글이 없어서 그릴 수 없는 별과 이어진 선

  const fromSide = edge.fromSide ?? facing(from.center, to.center);
  const toSide = edge.toSide ?? facing(to.center, from.center);

  return {
    id: edge.id,
    fromId: from.id,
    toId: to.id,
    from: anchor(from, fromSide),
    to: anchor(to, toSide),
    fromSide,
    toSide,
    // 별과 별을 잇는 선은 실선, 폴더 글자에서 나오는 선은 점선
    solid: from.kind === 'star' && to.kind === 'star',
  };
};

// ───────── 캔버스 → 지도 ─────────

const center = (node: CanvasNode): Point => ({
  x: node.x + (node.width ?? 0) / 2,
  y: node.y + (node.height ?? 0) / 2,
});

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
  const items = new Map<string, Item>();
  const stars: MapStar[] = [];
  const labels: MapLabel[] = [];

  canvas.nodes.forEach((node) => {
    const at = center(node);

    if (node.type === 'text') {
      const text = firstLine(node.text);
      if (!text) return;
      const halfWidth = textWidth(text) / 2 + PAD;
      const box = {
        left: halfWidth,
        right: halfWidth,
        top: FONT,
        bottom: FONT,
      };
      items.set(node.id, { id: node.id, kind: 'label', center: at, box });
      labels.push({ id: node.id, text, ...at, halfWidth });
      return;
    }

    if (node.type === 'file' && node.file) {
      const file = normalize(node.file);
      // 캔버스의 경로(posts/…)가 글의 경로(…)로 끝나는 글을 찾습니다.
      const post = posts.find(
        ({ path }) =>
          file === normalize(path) || file.endsWith(`/${normalize(path)}`),
      );
      if (!post) return; // 지워졌거나 아직 글이 아닌 파일

      const folders = file.split('/').slice(0, -1);
      stars.push({
        ...post.meta,
        ...at,
        id: node.id,
        path: file,
        label: toLabel(folders[folders.length - 1] ?? ''),
      });
      items.set(node.id, {
        id: node.id,
        kind: 'star',
        center: at,
        box: STAR_BOX,
      });
    }
  });

  const links = canvas.edges
    .map((edge) => toLink(edge, items))
    .filter((link): link is MapLink => link !== null);

  // 별에 붙은 글자(예: Cyber Defence Frameworks)가 있으면 그것을 이름으로 씁니다.
  const labelText = new Map(labels.map(({ id, text }) => [id, text]));
  stars.forEach((star) => {
    const named = links
      .map(({ fromId, toId }) =>
        fromId === star.id ? toId : toId === star.id ? fromId : null,
      )
      .map((id) => (id ? labelText.get(id) : undefined))
      .find(Boolean);
    if (named) star.label = named;
  });

  // 키보드로 이동하는 순서: 파일 경로 순서(1_, 2_, …, 10_)
  stars.sort((a, b) => a.path.localeCompare(b.path, 'en', { numeric: true }));

  return { stars, labels, links };
};

// ───────── 선택한 글과 같은 별자리 ─────────

/** 선택한 별과 선(별↔별)으로 이어진 별들, 그리고 그에 속한 선과 글자를 찾습니다. */
export const toActive = (selectedId: string, map: SpaceMapData) => {
  const starIds = new Set(map.stars.map((star) => star.id));
  const solid = map.links.filter((link) => link.solid);

  const stars = new Set([selectedId]);
  for (let grew = true; grew; ) {
    grew = false;
    solid.forEach(({ fromId, toId }) => {
      if (stars.has(fromId) !== stars.has(toId)) {
        stars.add(fromId);
        stars.add(toId);
        grew = true;
      }
    });
  }

  const items = new Set(stars);
  const links = new Set<string>();
  map.links.forEach((link) => {
    const ends = [link.fromId, link.toId];
    const hit = ends.filter((id) => stars.has(id));
    // 별↔별 선이거나, 별 하나가 속해 있는 글자↔별 선
    if (
      hit.length === 2 ||
      (hit.length === 1 && ends.some((id) => !starIds.has(id)))
    ) {
      links.add(link.id);
      ends.forEach((id) => !starIds.has(id) && items.add(id));
    }
  });

  return { items, links };
};
