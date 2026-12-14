import * as React from 'react';
import type { HeadFC, PageProps } from 'gatsby';

import Seo from '../components/seo';

import InfoPage from '../components/infoLayout';
import { CONTACT_EMAIL } from '../site';

import InfoLayout from '../components/infoLayout';

const PrivacyPage = ({ location }: PageProps) => (
  <InfoLayout pathname={location.pathname} title="개인정보처리방침">
    <p>시행일: 2026년 12월 14일</p>

    <h2>수집하는 정보</h2>
    <ul>
      <li>
        조회수: 중복 집계를 막기 위해 IP 주소를 해시한 값, 본 글, 날짜를
        저장해요.
      </li>
      <li>
        서버 접속 기록: 조회수 서버에 요청하면 IP 주소, 요청 시각, 요청 주소가
        기록될 수 있어요.
      </li>
      <li>
        댓글: utterances를 사용해요. GitHub 계정으로 로그인해 작성하며, 댓글은
        공개 GitHub 이슈에 저장돼요.
      </li>
    </ul>

    <h2>방문 통계 (Google Analytics)</h2>
    <p>
      방문 현황을 분석하기 위해 Google Analytics를 사용해요. 이 과정에서 쿠키와
      기기·브라우저 정보가 Google에 전달될 수 있어요.
    </p>

    <h2>광고 (Google AdSense)</h2>
    <ul>
      <li>
        Google을 포함한 제3자 광고 사업자는 쿠키를 사용해, 이 사이트나 다른
        사이트를 방문한 기록을 바탕으로 광고를 게재할 수 있어요.
      </li>
      <li>
        광고 게재 과정에서 제3자가 브라우저에 쿠키를 저장하거나 읽고, 웹 비콘
        또는 IP 주소로 정보를 수집할 수 있어요.
      </li>
      <li>
        <a href="https://adssettings.google.com">Google 광고 설정</a>에서 맞춤
        광고를 끌 수 있어요.
      </li>
      <li>
        <a href="https://policies.google.com/technologies/partner-sites">
          Google이 파트너 사이트의 정보를 사용하는 방식
        </a>
        도 확인해 보세요.
      </li>
    </ul>

    <h2>쿠키 거부</h2>
    <p>
      브라우저 설정에서 쿠키를 차단하거나 삭제할 수 있어요. 이 경우 일부 기능이
      제대로 동작하지 않을 수 있어요.
    </p>

    <h2>문의</h2>
    <p>
      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    </p>
  </InfoLayout>
);

export default PrivacyPage;

export const Head: HeadFC = () => (
  <Seo
    title="개인정보처리방침"
    description="f2rn 기술 블로그 개인정보처리방침"
  />
);
