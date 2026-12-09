import * as React from 'react';

import { graphql, type HeadFC, type PageProps } from 'gatsby';

import Layout from '../components/layout';
import Seo from '../components/seo';

import Space from '../components/space';
import { toLabel } from '../components/space/label';

import type { PostMeta } from '../types';
import type { StarGroup } from '../components/space/type';

type Node = {
  parent: { relativeDirectory: string; relativePath: string };
  frontmatter: PostMeta & { x: number | null; y: number | null };
};

type Data = { allMarkdownRemark: { nodes: Node[] } };

const toGroups = (nodes: Node[]): StarGroup[] => {
  // 파일 경로 순서(1_, 2_, …, 10_)가 곧 별을 잇는 순서입니다.
  const sorted = [...nodes].sort((a, b) =>
    a.parent.relativePath.localeCompare(b.parent.relativePath, 'en', {
      numeric: true,
    }),
  );

  // 글이 들어 있는 마지막 폴더가 곧 별자리입니다.
  const byFolder = new Map<string, Node[]>();
  sorted.forEach((node) => {
    const key = node.parent.relativeDirectory || 'posts';
    byFolder.set(key, [...(byFolder.get(key) ?? []), node]);
  });

  return [...byFolder].map(([key, list], row) => {
    // 좌표(x, y)를 적지 않은 글은 지도 아래쪽의 묶음별 줄에 차례로 놓습니다.
    let unplaced = 0;
    const folders = key.split('/');
    return {
      key,
      label: toLabel(folders[folders.length - 1]),
      parent: folders.slice(0, -1).join('/'),
      posts: list.map(({ frontmatter }) => {
        if (frontmatter.x != null && frontmatter.y != null) {
          return { ...frontmatter, x: frontmatter.x, y: frontmatter.y };
        }
        const x = -460 + unplaced++ * 130;
        return { ...frontmatter, x, y: 320 + row * 200 };
      }),
    };
  });
};

const HomePage = ({ data, location }: PageProps<Data>) => (
  <Layout pathname={location.pathname}>
    <main className="flex flex-1 flex-col">
      <Space groups={toGroups(data.allMarkdownRemark.nodes)} />
    </main>
  </Layout>
);

export default HomePage;

export const Head: HeadFC = () => <Seo />;

export const query = graphql`
  query {
    allMarkdownRemark {
      nodes {
        parent {
          ... on File {
            relativeDirectory
            relativePath
          }
        }
        frontmatter {
          slug
          x
          y
          title
          description
          date(formatString: "YYYY.MM.DD")
          tags
          cover
        }
      }
    }
  }
`;
