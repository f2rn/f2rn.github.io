import * as React from 'react';
import { graphql, navigate, type HeadFC, type PageProps } from 'gatsby';

import { tagCounts, tagPath } from '../tags';
import PostCard from '../components/postcard';
import Layout from '../components/layout';
import Seo from '../components/seo';
import Explorer from '../components/explorer';
import TagPanel from '../components/tagPanel';

import type { PostMeta } from '../types';

type Data = { allMarkdownRemark: { nodes: { frontmatter: PostMeta }[] } };

// 처음에 보여줄 개수이자, + 버튼을 누를 때마다 추가되는 개수
const PAGE_SIZE = 4;

// #All 옆에 보여줄 자주 쓴 태그 개수
const TOP_TAG_COUNT = 4;

// 모바일: 한 줄(contents로 풀어 order 정렬) / 데스크탑: 엇갈린 두 단
const column = 'contents md:flex md:min-w-0 md:flex-1 md:flex-col md:gap-12';

const pillBase =
  'rounded-full border-2 transition-colors disabled:cursor-default';
const pillOn = 'border-fg bg-fg text-bg';
const pillOff = 'border-fg/30 text-fg hover:border-fg/60';

const IndexPage = ({ data, location }: PageProps<Data>) => {
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const [panelOpen, setPanelOpen] = React.useState(false);
  // 서버에서 만든 HTML과 첫 렌더링을 맞추기 위해, 마운트 후에 URL의 태그를 읽어요.
  const [mounted, setMounted] = React.useState(false);
  const searchButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => setMounted(true), []);

  const tag = mounted ? new URLSearchParams(location.search).get('tag') : null;

  const allNodes = data.allMarkdownRemark.nodes;

  const allTags = React.useMemo(
    () => tagCounts(allNodes.map((n) => n.frontmatter.tags)),
    [allNodes],
  );
  const frequentTags = allTags.slice(0, TOP_TAG_COUNT).map(({ name }) => name);
  // 자주 쓴 태그가 아니어도(카드에서 눌러 들어온 경우) 선택된 태그는 칩으로 보여줘요
  const chips =
    tag && !frequentTags.includes(tag) ? [...frequentTags, tag] : frequentTags;

  const nodes = tag
    ? allNodes.filter(({ frontmatter }) => frontmatter.tags.includes(tag))
    : allNodes;
  const isFiltering = Boolean(tag);

  // 태그가 바뀌면 처음부터 다시 보여줘요
  React.useEffect(() => setVisibleCount(PAGE_SIZE), [tag]);

  const hasMore = visibleCount < nodes.length;

  // 앞에서부터 자르기 때문에 index가 유지되어, 기존 카드의 위치가 바뀌지 않아요
  const posts = nodes.slice(0, visibleCount).map((n, index) => ({
    post: n.frontmatter,
    index,
  }));

  const cards = (parity: number) =>
    posts
      .filter(({ index }) => index % 2 === parity)
      .map(({ post, index }) => (
        <PostCard key={post.slug} post={post} index={index} />
      ));

  const showMore = () => setVisibleCount((count) => count + PAGE_SIZE);

  const selectTag = (next: string | null) => {
    void navigate(next ? tagPath(next) : '/', { replace: true });
  };

  const closePanel = React.useCallback(() => {
    setPanelOpen(false);
    // 닫은 뒤에는 열었던 버튼으로 포커스를 돌려줘요
    requestAnimationFrame(() => searchButtonRef.current?.focus());
  }, []);

  const selectFromPanel = (next: string | null) => {
    selectTag(next);
    closePanel();
  };

  return (
    <Layout pathname={location.pathname} sidebar={<Explorer />}>
      <main className="mx-auto flex max-w-page flex-col gap-9 px-6 pb-14 pt-4 md:gap-14 md:px-12 md:pb-[72px] md:pt-10">
        <div className="flex flex-col gap-9 md:flex-row md:items-start md:gap-14">
          <div className={column}>
            <div className="flex flex-col items-start gap-1">
              <p className="font-hand text-[22px] font-bold text-muted">
                오늘의 기록, 차곡차곡
              </p>

              <h1 className="text-[28px] leading-tight text-accent md:text-[44px] mb-3">
                #Posts
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-3 self-stretch">
                <button
                  type="button"
                  aria-pressed={!tag}
                  onClick={() => selectTag(null)}
                  className={`${pillBase} ${tag ? pillOff : pillOn} px-4 py-0.5 font-hand text-xl font-bold -rotate-[4deg]`}
                >
                  <span className="tag-underline">#All</span>
                </button>
                {chips.map((name, i) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={tag === name}
                    onClick={() => selectTag(tag === name ? null : name)}
                    className={`${pillBase} ${tag === name ? pillOn : pillOff} px-4 py-0.5 font-hand text-xl font-bold ${i % 2 === 0 ? 'rotate-2' : '-rotate-2'}`}
                  >
                    <span className="tag-underline">#{name}</span>
                  </button>
                ))}
                <button
                  ref={searchButtonRef}
                  type="button"
                  aria-label="태그 전체 보기"
                  aria-haspopup="dialog"
                  onClick={() => setPanelOpen(true)}
                  className={`${pillBase} ${pillOff} flex h-10 w-10 items-center justify-center`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  >
                    <circle cx="10.5" cy="10.5" r="6.5" />
                    <path d="M15.5 15.5 21 21" />
                  </svg>
                </button>
              </div>
              {isFiltering && (
                <p
                  aria-live="polite"
                  className="mt-1 font-hand text-lg font-bold text-muted"
                >
                  {nodes.length}개의 글
                </p>
              )}
            </div>
            {cards(1)}
          </div>
          <div className={column}>
            {cards(0)}
            {hasMore && (
              <div
                className={`order-last flex items-center justify-center h-[200px] w-100%`}
              >
                <button
                  type="button"
                  onClick={showMore}
                  aria-label="글 더 보기"
                  className="flex h-14 w-14 items-center justify-center self-center rounded-full bg-fg text-3xl leading-none text-bg transition-transform hover:rotate-90"
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>
        {nodes.length === 0 && (
          <p className="text-center text-muted">
            {isFiltering
              ? '조건에 맞는 글이 없어요.'
              : '아직 작성한 글이 없어요.'}
          </p>
        )}
        {!hasMore && nodes.length > 0 && (
          <p className="text-center font-hand text-xl font-bold text-muted">
            여기까지 읽어줘서 고마워요
          </p>
        )}
      </main>
      {panelOpen && (
        <TagPanel
          total={allNodes.length}
          tags={allTags}
          selected={tag}
          onSelect={selectFromPanel}
          onClose={closePanel}
        />
      )}
    </Layout>
  );
};

export default IndexPage;

export const Head: HeadFC = () => <Seo />;

export const query = graphql`
  query {
    allMarkdownRemark(sort: { frontmatter: { date: DESC } }) {
      nodes {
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
