import * as React from 'react';
import type { HeadFC, PageProps } from 'gatsby';

import Seo from '../components/seo';

import { CONTACT_EMAIL } from '../site';
import InfoLayout from '../components/infoLayout';

const ContactPage = ({ location }: PageProps) => (
  <InfoLayout pathname={location.pathname} title="문의하기">
    <p>
      글의 오류 제보, 저작권 관련 요청, 기타 문의는 아래 이메일로 보내 주세요.
    </p>
    <p>
      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    </p>
  </InfoLayout>
);

export default ContactPage;

export const Head: HeadFC = () => (
  <Seo title="문의하기" description="f2rn 기술 블로그 문의 방법" />
);
