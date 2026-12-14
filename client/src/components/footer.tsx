import * as React from 'react';
import { Link } from 'gatsby';

const LINKS = [
  { label: '소개', to: '/about/' },
  { label: '문의하기', to: '/contact/' },
  { label: '개인정보처리방침', to: '/privacy/' },
];

const Footer = () => (
  <footer className="px-6 py-8 text-center text-sm text-muted">
    <nav aria-label="사이트 정보" className="mb-3 flex justify-center gap-5">
      {LINKS.map(({ label, to }) => (
        <Link key={to} to={to} className="hover:text-fg">
          {label}
        </Link>
      ))}
    </nav>
    <p suppressHydrationWarning>
      © {new Date().getFullYear()} f2rn. All rights reserved.
    </p>
  </footer>
);

export default Footer;
