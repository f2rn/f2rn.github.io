import { MapPost } from './type';

// 폴더 이름을 보기 좋게 다듬습니다. (phishing_analysis → Phishing Analysis)
export const toLabel = (folder: string) =>
  folder.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

// 경로 전체 (dev/server → Dev / Server)
export const toPathLabel = (path: string) =>
  path.split('/').map(toLabel).join(' / ');

export const isSameLabel = (
  current: { label: string; post: MapPost },
  posts: MapPost[],
) => {
  return posts.some((item) => item.slug === current.post.slug);
};
