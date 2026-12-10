import * as React from 'react';

import { graphql, type HeadFC, type PageProps } from 'gatsby';

import Layout from '../components/layout';
import Seo from '../components/seo';

import Space from '../components/space';

import canvas from '../../content/posts/home.canvas';

import { PostEntry } from '../components/space/type';
import { toSpaceMap } from '../components/space/utils/canvasToSpaceData';

import type { PostMeta } from '../types';

type Node = {
  parent: { relativePath: string };
  frontmatter: PostMeta;
};

type Data = { allMarkdownRemark: { nodes: Node[] } };

const toEntries = (nodes: Node[]): PostEntry[] =>
  nodes.map(({ parent, frontmatter }) => ({
    path: parent.relativePath,
    meta: frontmatter,
  }));

const HomePage = ({ data, location }: PageProps<Data>) => (
  <Layout pathname={location.pathname}>
    <main className="flex flex-1 flex-col">
      <Space
        map={toSpaceMap(canvas, toEntries(data.allMarkdownRemark.nodes))}
      />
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
            relativePath
          }
        }
        frontmatter {
          slug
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
