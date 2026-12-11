import * as React from 'react';

import Star from './star';

type Item = { id: string; text: string; depth: number };

/** 목차 한 줄의 높이(px). h1 / h2 */
const ROW_H1 = 40;
const ROW_H2 = 30;
const rowOf = (depth: number) => (depth === 1 ? ROW_H1 : ROW_H2);
/** 화면 위에서 이 비율 지점을 "지금 읽는 위치"로 봅니다. */
const READ_LINE = 0.3;
/** 선(line)이 놓이는 x 좌표(px). */
const LINE_X = 11;

const slugify = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-') || 'section';

type Props = {
  /** 본문(.prose-post) 요소. 여기서 h1, h2 를 수집합니다. */
  contentRef: React.RefObject<HTMLElement>;
  /** 본문이 바뀌면 목차를 다시 만들기 위한 값 */
  html: string;
};

const Toc = ({ contentRef, html }: Props) => {
  const [items, setItems] = React.useState<Item[]>([]);
  // 0 = 첫 번째 노드, items.length = 끝 노드. 소수점은 구간 사이의 진행도.
  const [progress, setProgress] = React.useState(0);
  const headingsRef = React.useRef<HTMLElement[]>([]);
  const navRef = React.useRef<HTMLElement>(null);

  // 1) 본문에서 제목 수집 + id 부여
  React.useEffect(() => {
    const root = contentRef.current;
    if (!root) return;

    const used = new Set<string>();
    const heads = Array.from(
      root.querySelectorAll<HTMLElement>('h1, h2'),
    );
    const next = heads.map((el) => {
      const text = el.textContent ?? '';
      let id = el.id || slugify(text);
      let n = 2;
      while (used.has(id)) id = `${slugify(text)}-${n++}`;
      used.add(id);
      el.id = id;
      return { id, text, depth: Number(el.tagName[1]) };
    });

    headingsRef.current = heads;
    setItems(next);
  }, [contentRef, html]);

  // 2) 스크롤 위치 → 진행도
  React.useEffect(() => {
    const root = contentRef.current;
    const heads = headingsRef.current;
    if (!root || heads.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const readLine = y + window.innerHeight * READ_LINE;
      const points = [
        ...heads.map((h) => h.getBoundingClientRect().top + y),
        root.getBoundingClientRect().bottom + y,
      ];

      const atPageBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 2;

      let p = heads.length;
      if (readLine <= points[0]) {
        p = 0;
      } else if (!atPageBottom) {
        for (let i = 0; i < points.length - 1; i++) {
          if (readLine < points[i + 1]) {
            p = i + (readLine - points[i]) / (points[i + 1] - points[i]);
            break;
          }
        }
      }
      setProgress(p);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [contentRef, items]);

  const n = items.length;

  // 각 줄의 위쪽 y, 중심 y (끝 노드까지 n+1개)
  const { tops, centers, total } = React.useMemo(() => {
    const tops: number[] = [];
    const centers: number[] = [];
    let y = 0;
    items.forEach((it) => {
      const h = rowOf(it.depth);
      tops.push(y);
      centers.push(y + h / 2);
      y += h;
    });
    tops.push(y);
    centers.push(y + ROW_H1 / 2);
    return { tops, centers, total: y + ROW_H1 };
  }, [items]);

  const markerY = React.useMemo(() => {
    if (n === 0) return 0;
    if (progress >= n) return centers[n];
    const i = Math.floor(progress);
    return centers[i] + (centers[i + 1] - centers[i]) * (progress - i);
  }, [progress, centers, n]);

  // 3) 목차가 화면보다 길면 마커가 보이도록 목차 자체도 따라 스크롤
  React.useEffect(() => {
    const nav = navRef.current;
    if (!nav || nav.scrollHeight <= nav.clientHeight) return;
    const top = nav.scrollTop;
    const bottom = top + nav.clientHeight;
    if (markerY < top + ROW_H1 || markerY > bottom - ROW_H1) {
      nav.scrollTop = markerY - nav.clientHeight / 2;
    }
  }, [markerY]);

  if (n < 2) return null;

  const active = Math.min(Math.floor(progress), n - 1);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#${id}`);
  };

  return (
    <aside
      aria-label="목차"
      className="pointer-events-none absolute right-full top-0 mr-10 hidden h-full w-56 xl:block"
    >
      <nav
        ref={navRef}
        className="pointer-events-auto sticky top-8 max-h-[calc(100dvh-4rem)] overflow-y-auto overflow-x-hidden py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ol className="relative" style={{ height: total }}>
          {/* 전체 선 */}
          <span
            aria-hidden="true"
            className="absolute w-0.5 -translate-x-1/2 rounded-full bg-tape"
            style={{
              left: LINE_X,
              top: centers[0],
              height: centers[n] - centers[0],
            }}
          />
          {/* 지나온 구간 */}
          <span
            aria-hidden="true"
            className="absolute w-0.5 -translate-x-1/2 rounded-full bg-accent"
            style={{
              left: LINE_X,
              top: centers[0],
              height: Math.max(0, markerY - centers[0]),
            }}
          />

          {items.map((item, i) => {
            const passed = i < progress;
            const isActive = i === active;
            const isSub = item.depth >= 2;

            return (
              <li
                key={item.id}
                className="absolute inset-x-0"
                style={{ top: tops[i], height: rowOf(item.depth) }}
              >
                <a
                  href={`#${item.id}`}
                  onClick={(e) => go(e, item.id)}
                  title={item.text}
                  aria-current={isActive ? 'location' : undefined}
                  className="group flex h-full items-center"
                >
                  {!isSub && (
                    <span
                      aria-hidden="true"
                      className={`absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 transition-colors duration-300 ${
                        passed
                          ? 'border-accent bg-accent'
                          : 'border-tape bg-bg group-hover:border-accent'
                      }`}
                      style={{ left: LINE_X }}
                    />
                  )}
                  <span
                    className={`truncate leading-none transition-colors duration-300 ${
                      isSub ? 'pl-11 text-[13px]' : 'pl-9 text-sm'
                    } ${
                      isActive
                        ? 'font-bold text-accent-light'
                        : 'text-muted group-hover:text-fg'
                    }`}
                  >
                    {item.text}
                  </span>
                </a>
              </li>
            );
          })}

          {/* 끝 노드 */}
          <li
            aria-hidden="true"
            className="absolute inset-x-0"
            style={{ top: tops[n], height: ROW_H1 }}
          >
            <span
              className={`absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                progress >= n ? 'bg-accent' : 'bg-tape'
              }`}
              style={{ left: LINE_X }}
            />
          </li>

          {/* 현재 위치 마커 */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute z-10 text-accent drop-shadow-[0_0_6px_rgba(173,152,230,0.9)]"
            style={{
              left: LINE_X,
              top: 0,
              transform: `translate(-50%, ${markerY}px) translateY(-50%)`,
            }}
          >
            <Star size={24} />
          </span>
        </ol>
      </nav>
    </aside>
  );
};

export default Toc;
