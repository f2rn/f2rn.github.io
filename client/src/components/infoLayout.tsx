import * as React from 'react';

import Layout from './layout';

type Props = { pathname: string; title: string; children: React.ReactNode };

/** 소개·문의·개인정보처리방침처럼 글만 있는 페이지의 틀 */
const InfoLayout = ({ pathname, title, children }: Props) => (
  <Layout pathname={pathname}>
    <main className="mx-auto w-full max-w-3xl px-6 pb-20 pt-8">
      <h1 className="border-b border-surface-raised pb-8 text-3xl leading-normal md:text-[40px]">
        {title}
      </h1>
      <div className="prose-post">{children}</div>
    </main>
  </Layout>
);

export default InfoLayout;
