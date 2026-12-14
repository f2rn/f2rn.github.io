import * as React from 'react';

import { graphql, Link, type HeadFC, type PageProps } from 'gatsby';

import Layout from '../../components/layout';
import Comments from '../../components/comments';
import Seo from '../../components/seo';
import ViewCount from '../../components/viewCount';

import type { PostMeta } from '../../types';
import { useIncreaseViews } from '../../hooks/useIncreaseViews';
import Toc from '../../components/toc';
import Explorer from '../../components/explorer';

type Data = { markdownRemark: { html: string; frontmatter: PostMeta } };

const PostPage = ({ data, location }: PageProps<Data>) => {
  const { html, frontmatter: post } = data.markdownRemark;

  useIncreaseViews(post.slug);
  const contentRef = React.useRef<HTMLDivElement>(null);

  return (
    <Layout
      pathname={location.pathname}
      sidebar={<Explorer current={location.pathname} />}
    >
      <div className="xl:pr-64">
        <main className="mx-auto max-w-3xl px-6 pb-20 pt-8">
          <article className="relative">
            <Toc key={post.slug} contentRef={contentRef} html={html} />
            <header className="mb-10 flex flex-col gap-3 border-b border-surface-raised pb-8">
              <div className="flex justify-between font-hand text-lg font-bold text-muted">
                <time>{post.date}</time>
                <ViewCount slug={post.slug} />
              </div>

              <h1 className="text-3xl leading-normal md:text-[40px]">
                {post.title}
              </h1>
              <ul className="flex flex-wrap gap-3">
                {post.tags.map((tag) => (
                  <li
                    key={tag}
                    className="font-hand text-lg font-bold text-accent-tag"
                  >
                    #{tag}
                  </li>
                ))}
              </ul>
            </header>

            <div
              ref={contentRef}
              className="prose-post"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </article>
          <Link
            to="/"
            className="mt-12 inline-flex min-h-11 items-center rounded-full bg-surface px-5"
          >
            ← 목록으로
          </Link>

          <Comments key={post.slug} />
        </main>
      </div>
    </Layout>
  );
};

export default PostPage;

export const Head: HeadFC<Data> = ({ data }) => (
  <Seo
    title={data.markdownRemark.frontmatter.title}
    description={data.markdownRemark.frontmatter.description}
  />
);

export const query = graphql`
  query ($id: String!) {
    markdownRemark(id: { eq: $id }) {
      html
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
`;
