import type { MapLink, SpaceMapData } from '../type';

/** start에서 실선(별↔별)을 따라 닿을 수 있는 별들 (start 포함) = 같은 별자리 */
const constellationOf = (start: string, solidLinks: MapLink[]) => {
  const next = new Map<string, string[]>();
  const connect = (a: string, b: string) =>
    next.set(a, [...(next.get(a) ?? []), b]);

  solidLinks.forEach(({ fromId, toId }) => {
    connect(fromId, toId);
    connect(toId, fromId);
  });

  const stars = new Set([start]);
  const queue = [start];
  for (const id of queue) {
    (next.get(id) ?? []).forEach((near) => {
      if (stars.has(near)) return;
      stars.add(near);
      queue.push(near);
    });
  }
  return stars;
};

/**
 * 선택한 별과 같은 별자리에 속한 것들을 찾습니다.
 * - items: 별자리의 별, 그 별에 붙은 폴더 글자
 * - links: 별↔별 선, 별↔폴더 글자 선
 */
export const toActive = (
  selectedId: string,
  { stars, links }: SpaceMapData,
) => {
  const starIds = new Set(stars.map((star) => star.id));
  const constellation = constellationOf(
    selectedId,
    links.filter((link) => link.solid),
  );

  const items = new Set(constellation);
  const activeLinks = new Set<string>();

  links.forEach(({ id, fromId, toId }) => {
    const fromIn = constellation.has(fromId);
    const toIn = constellation.has(toId);

    if (fromIn && toIn) {
      activeLinks.add(id);
      return;
    }

    // 한쪽만 별자리에 속해 있으면, 반대쪽이 폴더 글자일 때만 함께 켭니다.
    const other = fromIn ? toId : toIn ? fromId : undefined;
    if (other && !starIds.has(other)) {
      activeLinks.add(id);
      items.add(other);
    }
  });

  return { items, links: activeLinks };
};
