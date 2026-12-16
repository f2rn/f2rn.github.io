export type SearchPost = {
  url: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  cover: string | null;
  /** 마크다운 기호를 걷어 낸 본문 줄 */
  lines: string[];
};

type Field = 'any' | 'tag' | 'title' | 'content' | 'date';
type Term = { field: Field; word: string };

export type SearchResult = {
  post: SearchPost;
  score: number;
  snippet: string | null;
};

// 맥(APFS)의 자모 분리 문자열까지 같은 글자로 비교합니다.
const norm = (text: string) => text.normalize('NFC').toLowerCase();

export const toLines = (markdown: string): string[] =>
  markdown
    .normalize('NFC')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .map((line) =>
      line
        .replace(/!\[\[[^\]]*\]\]/g, '')
        .replace(/!\[[^\]]*\]\((?:[^()]|\([^)]*\))*\)/g, '')
        .replace(/\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g, '$1')
        .replace(/<\/?[a-z][^>]*>/gi, '')
        .replace(/^\s*(?:#{1,6}\s+|>+\s*|[-*+]\s+|\d+\.\s+)/, '')
        .replace(/```\w*|[`*~|]/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((line) => /[\p{L}\p{N}]/u.test(line));

/** `docker tag:web title:"정확한 문구" date:2026-12` → 조건 목록 */
export const parseQuery = (query: string): Term[] => {
  const terms: Term[] = [];
  const re =
    /(?:(tag|title|content|date):\s*)?(?:\(([^)]*)\)?|"([^"]*)"?|([^\s("]+))/gi;

  for (const m of query.normalize('NFC').matchAll(re)) {
    const field = (m[1]?.toLowerCase() ?? 'any') as Field;
    let value = norm(m[2] ?? m[3] ?? m[4] ?? '');
    // 값을 아직 안 쓴 `tag:` 는 조건으로 치지 않습니다.
    if (/^(tag|title|content|date):$/.test(value)) continue;
    if (field === 'tag') value = value.replace(/^#/, '');

    const words =
      m[3] !== undefined ? [value] : value.split(/\s+/).filter(Boolean);
    words.filter(Boolean).forEach((word) => terms.push({ field, word }));
  }
  return terms;
};

// 날짜는 2026.12.14로 보여 주므로 2026-12, 2026/12도 같은 것으로 봅니다.
const dateWord = (word: string) => word.replace(/[-/]/g, '.');

const scoreTerm = (post: SearchPost, { field, word }: Term): number => {
  const has = (text: string) => norm(text).includes(word);
  const on = (f: Field) => field === 'any' || field === f;

  return (
    (on('title') && has(post.title) ? 10 : 0) +
    (on('tag') && post.tags.some(has) ? 5 : 0) +
    (on('content') && has(post.description) ? 3 : 0) +
    (on('content') && post.lines.some(has) ? 1 : 0) +
    (on('date') && post.date.includes(dateWord(word)) ? 2 : 0)
  );
};

/** 속성별로 하이라이트할 단어. 일반 검색어는 네 속성 모두에 들어갑니다. */
export const highlightWords = (terms: Term[]) => {
  const of = (field: Field) =>
    terms
      .filter((t) => t.field === 'any' || t.field === field)
      .map((t) => (field === 'date' ? dateWord(t.word) : t.word));

  return {
    title: of('title'),
    tag: of('tag'),
    content: of('content'),
    date: of('date'),
  };
};

const makeSnippet = (post: SearchPost, terms: Term[]): string | null => {
  for (const { field, word } of terms) {
    if (field !== 'any' && field !== 'content') continue;

    const line = post.lines.find((l) => norm(l).includes(word));
    if (!line) continue;

    const at = norm(line).indexOf(word);
    const start = Math.max(0, at - 50);
    const end = Math.min(line.length, at + 130);
    return `${start > 0 ? '…' : ''}${line.slice(start, end)}${end < line.length ? '…' : ''}`;
  }
  return null;
};

export const search = (posts: SearchPost[], terms: Term[]): SearchResult[] =>
  posts
    .flatMap((post) => {
      const scores = terms.map((term) => scoreTerm(post, term));
      if (scores.some((s) => s === 0)) return [];
      return [
        {
          post,
          score: scores.reduce((a, b) => a + b, 0),
          snippet: makeSnippet(post, terms),
        },
      ];
    })
    .sort(
      (a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date),
    );
