---
slug: tryhackme-the-greenholt-phish
x: 350
y: 50
title: <tryhackme> The greenholt Phish
description: tryhackme The greenholt Phish 문제 풀이
date: 2026-12-02
tags:
  - soc
  - tryhackme
  - solved
  - phishing analysis
cover: Phishing Analysis
---

# 1. 실습

Greenholt PLC의 영업 임원이 거래처에서 온 것으로 보이는 의심스러운 이메일을 신고했고, SOC로 에스컬레이션되었습니다. 이 이메일이 정상인지 피싱인지 판별하는 것이 과제입니다.

> 신고된 의심 징후

- 이름 대신 일반적인 인사말 사용
- 예상 밖의 송금 요청
- 요청하지 않은 첨부파일
- 해당 고객의 평소 소통 방식과 다름

## a. 목표

1. 이메일에서 핵심 아티팩트(발신자, 도메인, IP, 첨부파일, URL 등)를 추출합니다.
2. 메시지 출처를 조사해 발신 근원과 진위를 확인합니다.
3. 분석 도구로 악성 여부를 평가합니다.

| 단계          | 확인 항목                                                    | 활용 예시                                |
| ------------- | ------------------------------------------------------------ | ---------------------------------------- |
| 헤더 분석     | From / Reply-To / Return-Path 불일치, 발신 IP, Received 경로 | 이메일 헤더 분석기, IP 평판 조회         |
| 인증 확인     | SPF, DKIM, DMARC 결과                                        | 헤더 내 Authentication-Results, DNS 조회 |
| 본문 분석     | 일반적 인사말, 긴급성, 송금 요청, 링크                       | 링크 도메인 확인, URL 평판 조회          |
| 첨부파일 분석 | 파일명, 확장자, 해시값                                       | 해시 추출 후 VirusTotal 등에서 조회      |
| 결론          | 정상 또는 피싱 판정                                          | 근거 정리                                |

## b. 문제

#### Q. What is the `Transfer Reference Number` listed in the email's **Subject** line?

> 이메일 제목란에 기재된 ‘이체 참조 번호’란 무엇인가요?

- A: 09674321

#### Q. What is the display name of the sender?

> 보낸 사람의 표시 이름은 무엇입니까?

- A: Mr. James Jackson

메일 원문에서 확인 가능

#### Q. Continue investigating the email headers. What is the sender's email address?

> 이메일 헤더를 계속 조사해 보세요. 발신자의 이메일 주소는 무엇입니까?

- A: `info@mutawamarine.com`

메일 원문에서 확인 가능

#### Q. What email address will receive a reply to this email?

> 이 이메일에 대한 답장은 어떤 이메일 주소로 전송되나요?

- A: `info.mutawamarine@mail.com`

메일 원문에서 확인 가능

#### Q. Begin analyzing the message source. What is the originating IP address of this email?

> 메시지 출처를 분석하기 시작합니다. 이 이메일의 발신 IP 주소는 무엇입니까?

- A: 192.119.71.157

![](attachments/IMG-20261202132744699.png)

헤더에서 `X-Originating-IP`를 찾습니다. 있으면 그 값이 발신 IP입니다. 주어진 소스에서는 두 개의 X-Originating-IP가 존재, 그 중 가장 아래에 있는 `X-Originating-IP`가 가장 오래된 발신지이므로 밑에 있는 IP가 정답

#### Q. Investigate the IP from the previous question with WHOIS search. Who is the owner (organization) of that IP address?

> 이전 질문에서 언급된 IP 주소를 WHOIS 검색을 통해 조사해 보세요. 해당 IP 주소의 소유자(조직)는 누구인가요?

> 이메일 헤더에서 확인된 Return-Path 도메인에 대해 SPF 레코드 검사를 실행하십시오. 이 도메인의 전체 SPF 레코드는 무엇입니까?

- A: HostPapa

![](attachments/IMG-20261202133648291.png)

랩환경에서 whois 명령어가 먹히지 않아서 `https://www.whois.com/whois/192.119.71.157`의 주소에 들어가서 확인

#### Q. Run an SPF record check on the Return-Path domain identified in the email headers. What is the full SPF record for this domain?

> 이메일 헤더에서 확인된 Return-Path 도메인에 대해 SPF 레코드 검사를 실행하십시오. 이 도메인의 전체 SPF 레코드는 무엇입니까?

- A: `v=spf1 include:spf.protection.outlook.com -all`

![](attachments/IMG-20261202134107025.png)

문제에서 제시한 대로 Return-Path의 도메인을 `https://dmarcian.com/spf-survey/`에 검색하여 SPF 레코드를 확인한다.

#### Q. Perform a DMARC lookup for the Return-Path domain found in the email headers. What is the complete DMARC record for this domain?

> 이메일 헤더에서 확인된 Return-Path 도메인에 대해 DMARC 조회를 수행하십시오. 이 도메인의 전체 DMARC 레코드는 무엇입니까?

![](attachments/IMG-20261202134413751.png)

문제에서 제시한 대로 Return-Path의 도메인을 `https://dmarcian.com/dmarc-inspector/`에 검색하여 DMARC 레코드를 확인한다.

#### Q. What is the file name of the attachment found in the email?

> 이메일 내용에서 첨부파일명은 무엇입니까?

- A: `SWT_#09674321____PDF__.CAB`

![](attachments/IMG-20261202134558921.png)

#### Q. Download the attachment to your virtual environment. Using the `sha256sum` command, what is the `SHA256` hash of the file?

> 첨부 파일을 가상 환경에 다운로드하십시오. sha256sum 명령어를 사용하여, 해당 파일의 SHA256 해시 값은 무엇입니까?

- A: `2e91c533615a9bb8929ac4bb76707b2444597ce063d84a4b33525e25074fff3f`

![](attachments/IMG-20261202141702452.png)

- 첨부받은 파일을 다운로드 받고 sha256sum 명령어를 활용, 해시값을 구함

#### Q. Investigate the file hash from the previous question using [VirusTotal](https://www.virustotal.com/gui/home/search).

What is the attachment's file size in `KB` (e.g., `122.31 KB`)?

> VirusTotal을 사용하여 이전 문제에서 제시된 파일 해시를 조사해 보세요. 첨부 파일의 크기는 KB 단위로 얼마입니까(예: 122.31 KB)?

- A: 400.26 KB

![](attachments/IMG-20261202141855073.png)

#### Q. Continue your research on the file. What is the actual file type of the attachment?

> 해당 파일에 대한 조사를 계속해 주세요. 첨부 파일의 실제 파일 형식은 무엇입니까?

- A: rar

![](attachments/IMG-20261202142104075.png)
