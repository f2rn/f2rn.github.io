---
slug: tryhackme-phishing-analysis-fundamental
x: -300
y: -200
title: <tryhackme> Phishing Analysis Fundamental
description: tryhackme Phishing Analysis Fundamental 문제 풀이
date: 2026-11-29
tags:
  - soc
  - tryhackme
  - phishing analysis
cover: Phishing Analysis
---

# 1. Introduce

## a. 개요

- **피싱**은 사용자를 속여 **민감한 정보를 유출**시키거나, 자신도 모르게 **악성코드를 설치·실행**하게 만들 수 있습니다.

- 사용자 **한 명**이 악성 링크를 클릭하거나 첨부파일을 열기만 해도 공격자가 네트워크에 **초기 침투 거점(initial foothold)**을 확보해 회사에 큰 피해를 줄 수 있습니다.

## b. 방어자(Defender)의 역할

1. 이메일 구성 요소를 분석해 **악성인지 정상인지 판별**
2. 향후 공격에 대비한 **보안 강화용 정보 수집**
3. 원본(raw) 이메일 파일을 조사해 의심 메일의 **실제 발신 출처와 의도** 파악

## c. 학습 목표

| 번호 | 목표             | 핵심 내용                             |
| ---- | ---------------- | ------------------------------------- |
| 1    | 이메일 전송 기초 | 메일이 전달되는 방식 이해             |
| 2    | 헤더 분석        | 이메일 헤더 살펴보기                  |
| 3    | 본문 분석        | 이메일 본문 조사 및 분석              |
| 4    | 피싱 유형        | 다양한 종류의 피싱 학습               |
| 5    | 위협 식별        | 이메일을 분석해 잠재적 보안 위협 찾기 |

> 실습 환경

- **Start Machine** 버튼을 클릭하면 머신이 **분할 화면(Split-Screen)** 모드로 실행됩니다.
- 실습용 이메일은 모두 대상 머신 바탕화면의 **`Email Samples`** 폴더에 있습니다.

# 2. Email address(이메일 주소의 구조)

## a. 개요

> 모든 피싱 조사는 **이메일 주소**에서 시작합니다. 구조를 이해하지 못하면 공격자가 악용하는 **단서를 놓칠 수 있습니다.**

## b. 구성 요소

- 오늘날의 이메일은 **1970년대 [ARPANET](https://www.darpa.mil/news/features/arpanet)**에서 대중화되었습니다.
- **Ray Tomlinson**이 사용자와 목적지 시스템을 구분하는 **`@` 기호**를 도입했습니다.

- 예시: **`david@tryhackme.com`**

## c. 문제

### Q. Identify the domain used in the following email address: `hatsalesman@tryhatme.com`

- A: tryhatme.com

# 3. Email Delivery(이메일 전송 과정과 프로토콜)

## a. 주요 프로토콜

| 프로토콜 | 정식 명칭                        | 역할                           |
| -------- | -------------------------------- | ------------------------------ |
| **SMTP** | Simple Mail Transfer Protocol    | 이메일 **보내기**              |
| **POP3** | Post Office Protocol             | 이메일을 기기로 **다운로드**   |
| **IMAP** | Internet Message Access Protocol | 여러 기기 간 이메일 **동기화** |

메일을 받을 때는 메일함 설정에 따라 **POP3 또는 IMAP** 중 하나를 사용합니다.

## b. POP3 vs IMAP

| 구분           | POP3                            | IMAP                                         |
| -------------- | ------------------------------- | -------------------------------------------- |
| 받은 메일 저장 | **단일 기기**에 다운로드해 저장 | **서버**에 저장, 여러 기기에서 다운로드 가능 |
| 보낸 메일 저장 | **발송한 기기**에 저장          | **서버**에 저장                              |
| 접근           | 메일을 받은 **그 기기에서만**   | **여러 기기** 간 동기화                      |
| 서버 보관      | 보통 다운로드 후 **삭제**       | 직접 삭제하기 전까지 **유지**                |

## c. 이메일의 전달 흐름

1. **발송**: 발신자의 메일 클라이언트가 **SMTP**로 발신 메일 서버에 전송
2. **DNS 조회**: 발신 서버가 수신 도메인의 메일 서버를 DNS에 문의
3. **DNS 응답**: DNS가 수신 메일 서버의 주소를 반환
4. **전달**: 인터넷을 거쳐 수신 메일 서버로 전송
5. **메일함 확인**: 수신자의 메일 클라이언트가 자신의 메일 서버에 접속
6. **수신**: **POP3(다운로드)** 또는 **IMAP(동기화)**으로 메일을 가져옴

```
발신자 ─SMTP→ 발신 서버 ─SMTP→ 수신 서버 ─POP3/IMAP→ 수신자
                 ↕
                DNS (수신 서버 주소 조회)
```

💡 **참고:** 2~3단계에서 조회하는 것은 DNS의 **MX(Mail Exchange) 레코드**이며, 서버 간 전달(4단계)에도 SMTP가 쓰입니다.

#### Q. Which protocol is responsible for sending an email from a client to a mail server?

> 클라이언트에서 메일 서버로 이메일을 전송하는 역할을 담당하는 프로토콜은 무엇입니까?

- A: SMTP

#### Q. Which service is used to look up the recipient domain’s mail server?

> 수신자 도메인의 메일 서버를 조회하는 데는 어떤 서비스가 사용되나요?

- A: DNS

#### Q. Bob wants to access his email from multiple devices, including his phone and laptop. Which protocol should he use?

> 밥은 휴대폰과 노트북을 비롯한 여러 기기에서 자신의 이메일을 확인하고 싶어 합니다. 어떤 프로토콜을 사용해야 할까요?

- A: IMAP

## 4. Email Header

## a. 구성 요소

| 구성             | 내용                                                       |
| ---------------- | ---------------------------------------------------------- |
| **헤더(Header)** | 발신자, 전달 과정에 관여한 서버 등 메시지의 **메타데이터** |
| **본문(Body)**   | 실제 메시지 내용 (**일반 텍스트** 또는 **HTML**)           |

## b. 주요 헤더 필드

> 1. 실습 파일: 바탕화면 `Email Samples` 폴더의 **`email1.eml`**

![](attachments/IMG-20261128160827661.png)

| 번호 | 필드         | 의미                             |
| ---- | ------------ | -------------------------------- |
| 1    | **From**     | 발신자의 이메일 주소             |
| 2    | **To**       | 수신자의 이메일 주소             |
| 3    | **Reply-To** | 답장이 전달되는 주소 (필수 아님) |
| 4    | **Subject**  | 제목                             |
| 5    | **Date**     | 발송 날짜와 시간                 |

> 2. 원본 메시지 보기 (Message Source)

![](attachments/IMG-20261128160915918.png)

- 결과

![](attachments/IMG-20261128160957839.png)

- 실제 결과

![](attachments/IMG-20261128161033810.png)

## c. 문제

#### Q. What is the full subject line of `email1.eml`?

> email1.eml 파일의 전체 제목은 무엇입니까?

- A: Help protect your budget by protecting your home

#### Q. View the message source of `email1.eml` using Thunderbird in your VM. What the IP address listed as the `X-Originating-Ip`?

- A: Help protect your budget by protecting your home

# 4. Email Body

## a. 본문 내용

- 이메일은 **일반 텍스트** 또는 **HTML**로 전송됩니다.
- HTML은 **이미지, 링크, 스타일** 등을 담을 수 있습니다.

## b. HTML 소스 확인

대부분의 메일 클라이언트는 **렌더링된 화면**을 보여주지만, 원본 소스를 보면 다음을 확인할 수 있습니다.

- 메시지의 구조
- 삽입된 요소 (링크, 이미지 등)
- 화면에 바로 드러나지 않는 **피싱·악성 징후**

`email1.eml`처럼 이미지가 차단되어 보이지 않아도, **소스에서는 HTML 구조를 확인**할 수 있습니다.

![](attachments/IMG-20261128161517570.png)

## b. 첨부파일 분석

첨부파일(문서, 이미지 등)은 메시지 소스 안에 **인코딩된 텍스트**로 들어 있습니다. 아래는 PDF 첨부의 예입니다.

| 헤더                          | 의미                          | 예시                         |
| ----------------------------- | ----------------------------- | ---------------------------- |
| **Content-Type**              | 파일 형식                     | `application/pdf`            |
| **Content-Disposition**       | 첨부파일 여부와 **파일 이름** | `attachment; filename="..."` |
| **Content-Transfer-Encoding** | 인코딩 방식                   | `base64`                     |

![](attachments/IMG-20261128161617904.png)

## d. 첨부파일 복원 순서

1. `Ctrl + U`로 원본 소스 열기
2. 위 헤더가 있는 첨부파일 영역 찾기
3. 헤더 아래의 **Base64 문자열만** 복사 (다음 경계선 `--...` 전까지)
4. [CyberChef](<https://gchq.github.io/CyberChef/#recipe=From_Base64('A-Za-z0-9%2B/%3D',true,false)>) 또는 [Base64 → PDF 변환기](https://www.apivoid.com/tools/base64-to-pdf/)로 디코딩
5. PDF 파일로 저장

## e. 문제

#### Q. Open up the `email2.txt` file to view the source of an attachment. What is the `Content-Type` of the attachment?

- A: application/pdf

![](attachments/IMG-20261128161853515.png)

#### Q. What is the name of the attachment from the previous question?

- A: zmqpalgh.pdf

#### A: Decode the base64 string using either a [PDF converter](https://www.apivoid.com/tools/base64-to-pdf/) or [CyberChef](<https://gchq.github.io/CyberChef/#recipe=From_Base64('A-Za-z0-9%2B/%3D',true,false)>)What is the hidden flag value?

- A: THM{BENIGN_PDF_ATTACHMENT}

https://www.apivoid.com/tools/base64-to-pdf/ 사이트를 활용, content 내용(점선 사이의 내용)을 pdf로 변환하여 flag를 얻음

![](attachments/IMG-20261128162657675.png)

# 5. 악성 이메일 유형과 피싱 분석

## a. 유형

| 유형                                                                                | 설명                                                       |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **[Spam](https://www.proofpoint.com/us/threat-reference/spam)**                     | 다수에게 보내는 원치 않는 대량 메일 (악성이면 **Malspam**) |
| **[Phishing](https://www.proofpoint.com/us/threat-reference/phishing)**             | 신뢰할 만한 대상을 **사칭**해 민감 정보를 빼냄             |
| **[Spear Phishing](https://www.proofpoint.com/us/threat-reference/spear-phishing)** | 개인정보를 활용해 **특정 개인·조직**을 겨냥                |
| **[Whaling](https://www.rapid7.com/fundamentals/whaling-phishing-attacks/)**        | **고위 임원(CEO, CFO)**을 노리는 스피어 피싱               |
| **[Smishing](https://www.proofpoint.com/us/threat-reference/smishing)**             | **문자(SMS)**를 이용한 피싱                                |
| **[Vishing](https://www.proofpoint.com/us/threat-reference/vishing)**               | **음성 통화**를 이용한 피싱                                |

## b. 피싱 메일의 특징

공격 목적(계정 탈취, 악성코드 유포, 무단 접근)이 달라도 속이는 수법은 비슷합니다.

| 특징                 | 설명 / 예시                                        |
| -------------------- | -------------------------------------------------- |
| **발신자 위장**      | 신뢰할 만한 주소처럼 꾸밈 (`noreply@microsof.com`) |
| **긴급성 조성**      | "24시간 내에 계정이 잠깁니다"                      |
| **브랜드 사칭**      | 실제 기업의 로고·색상 모방                         |
| **문법·맞춤법 오류** | 어색한 표현 (AI 때문에 점점 줄어듦)                |
| **일반적인 내용**    | 이름 대신 "Dear Customer"                          |
| **숨김·단축 링크**   | 실제 목적지를 감춤 (`bit.ly/secure-login`)         |
| **악성 첨부파일**    | 정상 파일로 위장 (`invoice.pdf.exe`)               |

## c. 안전한 분석: Defang

링크나 주소를 **클릭할 수 없는 형태**로 바꿔 실수로 접속하는 것을 막습니다.

- **원본:** `http://www.suspiciousdomain.com`
- **Defang:** `hxxp[://]www[.]suspiciousdomain[.]com`
- **도구:** CyberChef의 [URL Defang](<https://gchq.github.io/CyberChef/#recipe=Defang_URL(true,true,true,'Valid%20domains%20and%20full%20URLs')>), [IP Defang](<https://gchq.github.io/CyberChef/#recipe=Defang_IP_Addresses()>)

## d. 문제

![](attachments/IMG-20261128163630876.png)

![](attachments/IMG-20261128163903417.png)

#### Q. Which reputable organization is being spoofed in this phishing attempt?

> 이 피싱 시도에서 어떤 신뢰할 수 있는 기관의 신원을 도용하고 있습니까?

- A: HOME DEPOT

#### Q. What is the sender's email address?

> 보낸 사람의 이메일 주소는 무엇인가요?

- A: `support@teckbe.com`

#### Q. Inspect the email message source. What is the [defanged](<https://gchq.github.io/CyberChef/#recipe=Defang_IP_Addresses()>) `X-Originating-IP`?

> 이메일 메시지의 소스를 확인해 보세요. X-Originating-IP의 값이 어떻게 되어 있나요?

- A: `103[.]234[.]236[.]83`

#### Q. Continue analyzing the email message source. Which mail server generated the `Authentication-Results` header?

> 이메일 메시지 소스를 계속 분석하십시오. 어떤 메일 서버가 Authentication-Results 헤더를 생성했습니까?

- A: `atlas102.free.mail.gq1.yahoo.com`

# 6. 결론

## a. 정리

1. **이메일 주소의 구조**: 사용자 이름 `@` 도메인
2. **전달 과정**: 발신자에서 수신자까지의 경로
3. **소스 분석**: **헤더와 본문**의 원본 코드를 추출해 조사
4. **피싱 수법**: 실제 예시를 분석해 **공격자의 의도** 파악

## b. BEC (Business Email Compromise, 업무용 이메일 침해)

- 공격자가 **정상적인 내부 이메일 계정에 접근 권한을 획득**한 뒤, 그 계정으로 다른 사람을 속여 **승인되지 않았거나 사기성인 행동**을 하게 만드는 공격입니다.

- 실제 내부 계정에서 보내므로 발신 주소만으로는 걸러내기 어렵습니다. 송금·계좌 변경 같은 요청은 **전화 등 다른 경로로 확인**하는 것이 좋습니다.

## c. 문제

#### Q. What attack, signified by the acronym BEC, uses a compromised email to trick employees into fraud?

> BEC라는 약어로 표기되는 어떤 공격이 해킹당한 이메일을 이용해 직원들을 속여 사기를 저지르는가?

- A: Business Email Compromise
