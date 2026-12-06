import * as React from 'react';

const Footer = () => (
  <footer className="px-6 py-5 text-center text-sm text-muted">
    <p suppressHydrationWarning>
      © {new Date().getFullYear()} 0xDenken. All rights reserved.
    </p>
  </footer>
);

export default Footer;
