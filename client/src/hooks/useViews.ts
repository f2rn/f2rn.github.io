import { useQuery } from '@tanstack/react-query';
import { API_URL, fetchViews, viewsKey } from '../api/view';

/** 글 하나의 조회수. 같은 slug는 캐시를 함께 씁니다. */
const useViews = (slug: string) =>
  useQuery({
    queryKey: viewsKey(slug),
    queryFn: ({ signal }) => fetchViews(slug, signal),
    // API 주소가 없으면 요청하지 않아요.
    enabled: Boolean(API_URL),
  });

export default useViews;
