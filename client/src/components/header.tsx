import * as React from 'react';

import { Link } from 'gatsby';

import Star from './star';
import Search from './search';

const MENU: { label: string; to: string }[] = [
  { label: 'Home', to: '/' },
  { label: 'Posts', to: '/posts/' },
];

const item = 'flex min-h-11 items-center rounded-full px-[18px] text-[17px]';

type Props = { pathname: string; wide?: boolean };

const Header = ({ pathname, wide }: Props) => {
  const [open, setOpen] = React.useState(false);
  const [searching, setSearching] = React.useState(false);

  return (
    <header
      className={`mx-auto flex w-full flex-wrap items-center justify-between gap-4 p-5 md:py-5 ${wide ? 'md:px-6' : 'max-w-page md:px-12'}`}
    >
      <Link
        to="/"
        aria-label="홈"
        className="flex gap-0.5 text-[40px] leading-none"
      >
        F's
        <Star className="text-accent" />
      </Link>

      <button
        type="button"
        className="ml-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface hover:bg-surface-soft md:order-last md:ml-0"
        aria-label="검색"
        aria-haspopup="dialog"
        onClick={() => setSearching(true)}
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
      </button>
      {searching && <Search onClose={() => setSearching(false)} />}

      <button
        type="button"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-surface md:hidden"
        aria-label="메뉴"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(!open)}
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
          <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M5 8h14M5 16h14'} />
        </svg>
      </button>

      <nav
        id="site-menu"
        className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-1 rounded-3xl bg-surface p-1.5 md:ml-auto md:flex md:w-auto md:flex-row md:rounded-full`}
      >
        {MENU.map(({ label, to }) => (
          <Link
            key={label}
            to={to}
            className={`${item} ${to === pathname ? 'bg-accent-strong text-white' : 'text-fg'}`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
};

export default Header;
