import type { CanvasData } from '../space/type';

export type TreePost = { path: string; title: string; url: string };

export type Folder = {
  name: string;
  path: string;
  folders: Folder[];
  posts: TreePost[];
};

// 맥(APFS)은 한글 파일 이름을 자모로 풀어 쓸 수 있어서, 비교 전에 같은 꼴로 맞춥니다.
const normalize = (path: string) => path.normalize('NFC');

const compare = (a: string, b: string) =>
  a.localeCompare(b, 'ko', { numeric: true });

const sort = (folder: Folder) => {
  folder.folders.sort((a, b) => compare(a.name, b.name));
  folder.posts.sort((a, b) => compare(a.title, b.title));
  folder.folders.forEach(sort);
};

/** 홈 지도와 같이 home.canvas의 file 상자에 올린 글만, 파일 경로의 폴더대로 묶습니다. */
export const toTree = (canvas: CanvasData, posts: TreePost[]): Folder => {
  const files = canvas.nodes.flatMap((node) =>
    node.type === 'file' && node.file ? [normalize(node.file)] : [],
  );
  const root: Folder = { name: '', path: '', folders: [], posts: [] };

  posts.forEach((post) => {
    const path = normalize(post.path);
    if (!files.some((file) => file === path || file.endsWith(`/${path}`)))
      return;

    let folder = root;
    path
      .split('/')
      .slice(0, -1)
      .forEach((name) => {
        let next = folder.folders.find((child) => child.name === name);
        if (!next) {
          const childPath = folder.path ? `${folder.path}/${name}` : name;
          next = { name, path: childPath, folders: [], posts: [] };
          folder.folders.push(next);
        }
        folder = next;
      });
    folder.posts.push(post);
  });

  sort(root);
  return root;
};
