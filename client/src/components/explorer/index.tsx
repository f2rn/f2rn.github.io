import * as React from 'react';
import { graphql, Link, useStaticQuery } from 'gatsby';

import canvas from '../../../content/posts/home.canvas';

import { toTree, type Folder } from './tree';

type Data = {
  allMarkdownRemark: {
    nodes: {
      parent: { relativePath: string };
      frontmatter: { title: string };
      gatsbyPath: string;
    }[];
  };
};

// 페이지를 옮겨도 접어 둔 폴더가 유지되도록 컴포넌트 밖에 둡니다.
const closedFolders = new Set<string>();

const row =
  'flex min-h-9 w-full items-center gap-1.5 rounded-lg pr-2 text-left text-[15px] leading-snug hover:bg-surface-soft';

const indent = (depth: number) => ({ paddingLeft: 8 + depth * 16 });

type BranchProps = { folder: Folder; depth: number; current?: string };

const Branch = ({ folder, depth, current }: BranchProps) => (
  <ul>
    {folder.folders.map((child) => (
      <FolderItem
        key={child.path}
        folder={child}
        depth={depth}
        current={current}
      />
    ))}
    {folder.posts.map((post) => {
      const active = post.url === current;
      return (
        <li key={post.url}>
          <Link
            to={post.url}
            aria-current={active ? 'page' : undefined}
            className={`${row} py-1 ${active ? 'bg-surface-raised text-accent-light' : 'text-muted-raised'}`}
            style={{ paddingLeft: 26 + depth * 16 }}
          >
            {post.title}
          </Link>
        </li>
      );
    })}
  </ul>
);

const FolderItem = ({ folder, depth, current }: BranchProps) => {
  const [open, setOpen] = React.useState(!closedFolders.has(folder.path));

  const toggle = () => {
    if (open) closedFolders.add(folder.path);
    else closedFolders.delete(folder.path);
    setOpen(!open);
  };

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={toggle}
        className={`${row} text-fg`}
        style={indent(depth)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="12"
          height="12"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 text-muted transition-transform ${open ? 'rotate-90' : ''}`}
        >
          <path d="M9 5l7 7-7 7" />
        </svg>
        {folder.name}
      </button>
      {open && <Branch folder={folder} depth={depth + 1} current={current} />}
    </li>
  );
};

/** 옵시디언처럼 왼쪽에 붙는 폴더 목록. current는 지금 보는 글의 주소입니다. */
const Explorer = ({ current }: { current?: string }) => {
  const [open, setOpen] = React.useState(false);
  const { allMarkdownRemark } = useStaticQuery<Data>(graphql`
    query {
      allMarkdownRemark {
        nodes {
          parent {
            ... on File {
              relativePath
            }
          }
          frontmatter {
            title
          }
          gatsbyPath(filePath: "/posts/{MarkdownRemark.frontmatter__slug}")
        }
      }
    }
  `);

  const tree = toTree(
    canvas,
    allMarkdownRemark.nodes.map((node) => ({
      path: node.parent.relativePath,
      title: node.frontmatter.title,
      url: node.gatsbyPath,
    })),
  );

  return (
    <aside className="border-y border-surface-raised bg-surface lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="explorer"
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between px-5 lg:hidden"
      >
        폴더
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <nav
        id="explorer"
        aria-label="글 폴더"
        className={`${open ? 'block' : 'hidden'} p-3 lg:sticky lg:top-0 lg:block lg:max-h-dvh lg:overflow-y-auto`}
      >
        <Branch folder={tree} depth={0} current={current} />
      </nav>
    </aside>
  );
};

export default Explorer;
