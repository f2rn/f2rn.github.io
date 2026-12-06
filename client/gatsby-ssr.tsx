import type { GatsbySSR } from 'gatsby';

export { wrapRootElement } from './src/providers/query';

export const onRenderBody: GatsbySSR['onRenderBody'] = ({
  setHtmlAttributes,
}) => {
  setHtmlAttributes({ lang: 'ko' });
};
