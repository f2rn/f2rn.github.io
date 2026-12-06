import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { GatsbyBrowser } from 'gatsby';

const QueryProvider = ({ children }: { children: React.ReactNode }) => {
  // 렌더링마다 새로 만들지 않고, SSR에서는 요청끼리 캐시를 공유하지 않게 해요.
  const [client] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

// gatsby-browser와 gatsby-ssr에서 함께 사용합니다.
export const wrapRootElement: GatsbyBrowser['wrapRootElement'] = ({
  element,
}) => <QueryProvider>{element}</QueryProvider>;
