import * as React from 'react';

// 댓글(GitHub 이슈)이 저장될 공개 저장소
const REPO = '0x-denken/0x-denken.github.io';
// 밝은 화면을 원하면 'github-light'로 바꾸세요
const THEME = 'github-dark';

/** utterances(https://utteranc.es) 댓글창. 글 주소(pathname)마다 이슈 하나가 연결됩니다. */
const Comments = () => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const script = document.createElement('script');
    script.src = 'https://utteranc.es/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('repo', REPO);
    script.setAttribute('issue-term', 'pathname');
    script.setAttribute('theme', THEME);
    container.appendChild(script);

    return () => container.replaceChildren();
  }, []);

  return <div ref={containerRef} className="mt-16" />;
};

export default Comments;
