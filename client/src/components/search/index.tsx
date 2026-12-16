import * as React from 'react';
import { graphql, Link, useStaticQuery } from 'gatsby';

import canvas from '../../../content/posts/home.canvas';

import { tagCounts } from '../../tags';
import type { PostMeta } from '../../types';
import {
  highlightWords,
  parseQuery,
  search,
  toLines,
  type SearchPost,
  type SearchResult,
} from './match';

type Data = {
  allMarkdownRemark: {
    nodes: {
      rawMarkdownBody: string;
      parent: { relativePath: string };
      frontmatter: PostMeta;
      gatsbyPath: string;
    }[];
  };
};

const OPTIONS = [
  { key: 'tag:', desc: '태그 검색' },
  { key: 'title:', desc: '제목 검색' },
  { key: 'content:', desc: '내용 검색' },
  { key: 'date:', desc: '날짜 검색' },
];

const usePosts = (): SearchPost[] => {
  const { allMarkdownRemark } = useStaticQuery<Data>(graphql`
    query {
      allMarkdownRemark(sort: { frontmatter: { date: DESC } }) {
        nodes {
          rawMarkdownBody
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
          gatsbyPath(filePath: "/posts/{MarkdownRemark.frontmatter__slug}")
        }
      }
    }
  `);

  return React.useMemo(() => {
    // 홈 지도·폴더 목록과 같이 home.canvas에 올린 글만 검색됩니다.
    const files = canvas.nodes.flatMap((node) =>
      node.type === 'file' && node.file ? [node.file.normalize('NFC')] : [],
    );

    return allMarkdownRemark.nodes.flatMap((node) => {
      const path = node.parent.relativePath.normalize('NFC');
      if (!files.some((f) => f === path || f.endsWith(`/${path}`))) return [];

      const { title, description, date, tags, cover } = node.frontmatter;
      return [
        {
          url: node.gatsbyPath,
          title,
          description: description ?? '',
          date: date ?? '',
          tags: tags ?? [],
          cover,
          lines: toLines(node.rawMarkdownBody),
        },
      ];
    });
  }, [allMarkdownRemark]);
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const Highlight = ({ text, words }: { text: string; words: string[] }) => {
  if (!words.length) return <>{text}</>;

  const re = new RegExp(`(${words.map(escape).join('|')})`, 'gi');
  return (
    <>
      {text
        .normalize('NFC')
        .split(re)
        .map((part, i) =>
          i % 2 ? (
            <mark key={i} className="rounded bg-accent/25 text-inherit">
              {part}
            </mark>
          ) : (
            part
          ),
        )}
    </>
  );
};

type ItemProps = {
  result: SearchResult;
  words: ReturnType<typeof highlightWords>;
  onNavigate: () => void;
};

const ResultItem = ({ result, words, onNavigate }: ItemProps) => {
  const { post, snippet } = result;

  return (
    <li className="border-b border-surface-raised">
      <Link
        to={post.url}
        onClick={onNavigate}
        className="group flex flex-col gap-5 rounded-2xl py-8 md:flex-row md:items-center md:gap-10"
      >
        <div
          aria-hidden="true"
          className="flex h-40 shrink-0 items-center justify-center rounded-2xl bg-cover-steel px-4 text-center text-2xl text-white transition-colors group-hover:bg-accent-strong md:h-48 md:w-72"
        >
          {post.cover || post.title}
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <time className="font-hand text-lg font-bold text-muted">
            <Highlight text={post.date} words={words.date} />
          </time>
          <h3 className="text-2xl leading-snug group-hover:text-accent-light md:text-3xl">
            <Highlight text={post.title} words={words.title} />
          </h3>
          <p className="text-muted-soft">
            <Highlight text={post.description} words={words.content} />
          </p>
          {snippet && (
            <p className="rounded-xl bg-surface px-4 py-3 text-sm leading-7 text-muted">
              <Highlight text={snippet} words={words.content} />
            </p>
          )}
          <p className="flex flex-wrap gap-x-4 gap-y-1 font-hand text-lg font-bold text-accent-tag">
            {post.tags.map((tag) => (
              <span key={tag}>
                #<Highlight text={tag} words={words.tag} />
              </span>
            ))}
          </p>
        </div>
      </Link>
    </li>
  );
};

const chip =
  'min-h-11 rounded-full border px-5 text-[15px] transition-colors hover:border-accent hover:text-accent-light';

/** 화면 전체를 덮는 검색창. <dialog>라서 Esc 닫기와 포커스 가두기는 브라우저가 해 줍니다. */
const Search = ({ onClose }: { onClose: () => void }) => {
  const posts = usePosts();
  const [query, setQuery] = React.useState('');
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    dialogRef.current?.showModal();
    inputRef.current?.focus();
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = 'hidden';
    return () => {
      style.overflow = before;
    };
  }, []);

  const terms = React.useMemo(() => parseQuery(query), [query]);
  const results = React.useMemo(() => search(posts, terms), [posts, terms]);
  const tags = React.useMemo(
    () => tagCounts(posts.map((p) => p.tags)),
    [posts],
  );
  const words = highlightWords(terms);

  // 일반 검색어가 이름에 들어간 태그 (tag: 같은 옵션 값은 제외)
  const matchedTags = tags.filter(({ name }) =>
    terms.some(
      (t) =>
        t.field === 'any' &&
        name.normalize('NFC').toLowerCase().includes(t.word),
    ),
  );
  const fillTag = (name: string) =>
    fill(/\s/.test(name) ? `tag:"${name}"` : `tag:${name}`);

  const fill = (value: string) => {
    setQuery(value);
    inputRef.current?.focus();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label="검색"
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-bg p-0 text-fg"
    >
      <div className="mx-auto w-full max-w-4xl px-6 pb-20 pt-5">
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="검색 닫기"
            onClick={() => dialogRef.current?.close()}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-surface hover:bg-surface-soft"
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <h2 className="mb-8 mt-6 text-4xl md:mt-12 md:text-5xl">Search</h2>

        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // type="search"는 첫 Esc에 입력만 지워서, 바로 닫히게 합니다.
            if (e.key !== 'Escape' || e.nativeEvent.isComposing) return;
            e.preventDefault();
            dialogRef.current?.close();
          }}
          placeholder="입력하여 검색하기..."
          aria-label="검색어"
          className="h-14 w-full rounded-full border-2 border-surface-raised bg-surface px-6 text-lg outline-none placeholder:text-muted focus:border-accent"
        />

        {terms.length === 0 ? (
          <>
            <section className="mt-4 rounded-2xl border border-surface-raised bg-surface p-2">
              <h3 className="px-3 py-2 text-sm text-muted">검색 옵션</h3>
              <ul>
                {OPTIONS.map(({ key, desc }) => (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => fill(key)}
                      className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left hover:bg-surface-raised"
                    >
                      <span>{key}</span>
                      <span className="text-muted">{desc}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <h3 className="mb-6 mt-12 text-3xl">Tags</h3>
            <div className="flex flex-wrap gap-3">
              {tags.map(({ name, count }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => fillTag(name)}
                  className={`${chip} border-surface-raised`}
                >
                  {name} ({count})
                </button>
              ))}
            </div>
          </>
        ) : (
          <section className="mt-10">
            {matchedTags.length > 0 && (
              <div className="mb-10">
                <h3 className="mb-4 text-2xl">Tags</h3>
                <div className="flex flex-wrap gap-3">
                  {matchedTags.map(({ name, count }) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => fillTag(name)}
                      className={`${chip} border-surface-raised`}
                    >
                      #<Highlight text={name} words={words.tag} /> ({count})
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p role="status" className="font-hand text-xl font-bold text-muted">
              {results.length
                ? `${results.length}개의 글을 찾았어요`
                : '검색 결과가 없어요'}
            </p>
            <ul>
              {results.map((result) => (
                <ResultItem
                  key={result.post.url}
                  result={result}
                  words={words}
                  onNavigate={() => dialogRef.current?.close()}
                />
              ))}
            </ul>
          </section>
        )}
      </div>
    </dialog>
  );
};

export default Search;
