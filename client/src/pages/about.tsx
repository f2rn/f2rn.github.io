import * as React from 'react';
import type { HeadFC, PageProps } from 'gatsby';

import Seo from '../components/seo';
import InfoLayout from '../components/infoLayout';

const AboutPage = ({ location }: PageProps) => (
  <InfoLayout pathname={location.pathname} title="소개">
    <p>
      안녕하세요, f2rn이에요. 웹 보안을 공부하면서 배운 내용을 정리하는 기술
      블로그예요.
    </p>

    <h2>다루는 주제</h2>
    <ul>
      <li>보안 전문가로서 배운 내용들 여러가지들을 기록</li>
    </ul>

    <h2>운영 방식</h2>

    <p>
      옵시디언에서 정리한 노트를 가져와 블로그로 보여줘요. 직접 공부하고 실습한
      내용을 바탕으로 작성해요.
    </p>
  </InfoLayout>
);

export default AboutPage;

export const Head: HeadFC = () => (
  <Seo title="소개" description="f2rn 기술 블로그 소개" />
);
