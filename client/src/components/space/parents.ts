import { toLabel } from './label';

import type { Point } from './spaceMap/type';
import type { ParentNode, StarGroup } from './type';

// starGroupView의 제목 위치(left - 40, top - 80)와 같은 값입니다.
const TITLE_OFFSET: Point = { x: -40, y: -80 };
// 폴더 글자(text-3xl) 한 글자의 대략적인 너비
const CHAR_WIDTH = 16;
// 폴더 글자 오른쪽 끝에서 하위 항목 왼쪽 끝까지의 거리 (점선이 보이는 길이)
const LINK = 140;
// 하위 항목이 여럿일 때, 가장 위 항목보다 얼마나 위에 둘지
const RISE = 90;

// 별자리 제목의 왼쪽 가운데
const titleLeft = (group: StarGroup): Point => ({
  x: Math.min(...group.posts.map((p) => p.x)) + TITLE_OFFSET.x,
  y: Math.min(...group.posts.map((p) => p.y)) + TITLE_OFFSET.y + 16,
});

type Folder = { groups: StarGroup[]; subs: Set<string> };

/** 폴더 단계(dev → server, tryhackme)마다 글자 하나와, 아래 항목으로 이어지는 점선을 계산합니다. */
export const toParents = (groups: StarGroup[]): ParentNode[] => {
  // 폴더 경로 → 그 폴더 바로 아래의 별자리들과 하위 폴더들
  const folders = new Map<string, Folder>();
  const folderOf = (path: string) => {
    if (!folders.has(path)) folders.set(path, { groups: [], subs: new Set() });
    return folders.get(path) as Folder;
  };

  groups.forEach((group) => {
    const names = group.parent ? group.parent.split('/') : [];
    names.forEach((_, i) => {
      const folder = folderOf(names.slice(0, i + 1).join('/'));
      if (i === names.length - 1) folder.groups.push(group);
      else folder.subs.add(names.slice(0, i + 2).join('/'));
    });
  });

  const nodes: ParentNode[] = [];

  // 아래 항목부터 자리를 정하고, 자신의 왼쪽 가운데를 돌려줍니다.
  const place = (path: string): Point => {
    const folder = folderOf(path);
    const targets = [
      ...folder.groups.map(titleLeft),
      ...[...folder.subs].map(place),
    ];

    const label = toLabel(path.split('/').pop() ?? path);
    const width = label.length * CHAR_WIDTH;
    const x = Math.min(...targets.map((t) => t.x)) - LINK;
    const y =
      targets.length === 1
        ? targets[0].y
        : Math.min(...targets.map((t) => t.y)) - RISE;

    nodes.push({ path, label, x, y, width, targets });
    return { x: x - width, y };
  };

  // 최상위 폴더(dev, tryhackme)부터 시작합니다.
  [...folders.keys()].filter((path) => !path.includes('/')).forEach(place);

  return nodes;
};
