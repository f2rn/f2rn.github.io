import * as React from 'react';
import type { HeadFC, PageProps } from 'gatsby';

import Layout from '../components/layout';
import Seo from '../components/seo';
import Explorer from '../components/explorer';

const PostsPage = ({ location }: PageProps) => (
  <Layout pathname={location.pathname} sidebar={<Explorer />}>
    <div className="xl:pr-64">
      <main className="mx-auto max-w-3xl px-6 pb-20 pt-8">
        <header className="mb-10 flex flex-col gap-3 border-b border-surface-raised pb-8">
          <p className="font-hand text-lg font-bold text-muted">
            오늘의 기록, 차곡차곡
          </p>
          <h1 className="text-3xl leading-normal md:text-[40px]">Introduce</h1>
        </header>

        <div className="prose-post">
          <p>
            옵시디언에서 정리한 노트를 그대로 가져와 블로그로 만든 프로젝트예요.
          </p>

          <h2>Home 화면</h2>
          <ul>
            <li>글 하나가 별 하나예요.</li>
            <li>폴더 이름과 글을 선으로 이어 별자리처럼 보여줘요.</li>
            <li>
              별을 누르면 아래에 미리보기가 나오고, “글 읽기”로 들어갈 수
              있어요.
            </li>
          </ul>

          <h2>글 보는 방법</h2>
          <ul>
            <li>
              왼쪽 폴더에서 글을 고르세요. 좁은 화면에서는 “폴더” 버튼을 누르면
              펼쳐져요.
            </li>
            <li>폴더 이름을 누르면 접거나 펼 수 있어요.</li>
            <li>넓은 화면에서는 글 오른쪽의 목차로 바로 이동할 수 있어요.</li>
          </ul>
        </div>
      </main>
    </div>
  </Layout>
);

export default PostsPage;

export const Head: HeadFC = () => <Seo />;
