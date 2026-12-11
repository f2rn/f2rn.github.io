import * as React from 'react';

const Footer = () => (
  <footer className="px-6 py-8 text-center text-sm text-muted">
    <p suppressHydrationWarning>
      © {new Date().getFullYear()} f2rn. All rights reserved.
    </p>
  </footer>
);

export default Footer;
