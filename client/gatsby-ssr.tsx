import * as React from 'react';

import type { GatsbySSR } from 'gatsby';

export { wrapRootElement } from './src/providers/query';

export const onRenderBody: GatsbySSR['onRenderBody'] = ({
  setHtmlAttributes,
  setHeadComponents,
}) => {
  setHtmlAttributes({ lang: 'ko' });

  setHeadComponents([
    <script
      key="adsense"
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7055467412902448"
      crossOrigin="anonymous"
    />,
  ]);
};
