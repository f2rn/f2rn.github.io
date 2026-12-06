// 배포 환경에서는 GATSBY_API_URL로 API 서버 주소를 넣어 주세요. (빌드 시점에 반영됩니다)
export const API_URL = (
  process.env.GATSBY_API_URL ||
  (process.env.NODE_ENV === 'development' ? 'http://localhost:4000' : '')
).replace(/\/+$/, '');

export const viewsKey = (slug: string) => ['views', slug] as const;

export const fetchViews = async (
  slug: string,
  signal?: AbortSignal,
): Promise<number> => {
  const res = await fetch(`${API_URL}/api/views/${encodeURIComponent(slug)}`, {
    signal,
  });
  if (!res.ok) throw new Error(`조회수를 불러오지 못했어요. (${res.status})`);

  const { views } = (await res.json()) as { views: number };
  return views;
};

export const increaseViews = async (slug: string): Promise<number> => {
  const res = await fetch(`${API_URL}/api/views/${encodeURIComponent(slug)}`, {
    method: 'POST',
  });

  if (!res.ok) throw new Error(`조회수를 올리지 못했어요. (${res.status})`);

  const { views } = (await res.json()) as { views: number };
  return views;
};
