---
slug: tryhackme-phishing-prevention
x: 240
y: -50
title: <tryhackme> Phishing Prevention
description: tryhackme Phishing Prevention 문제 풀이
date: 2026-11-29
tags:
  - soc
  - tryhackme
  - phishing analysis
cover: Phishing Analysis
---

# 1. introduction

## a. 개요

- **피싱**은 공격자가 대상 시스템에 **최초 접근(Initial Access)** 하는 데 쓰는 가장 흔하고 효과적인 방법 중 하나입니다.
- 방어자는 다양한 **도구와 통제 수단**으로 악성 이메일로부터 사용자를 보호할 수 있습니다.
- MITRE ATT&CK의 [Phishing for Information (T1598)](https://attack.mitre.org/techniques/T1598)은 대상을 속여 **정보를 빼내려는 시도**를 말합니다.

## b. 학습 목표

> **핵심 이메일 보안 통제 이해**

| 기술       | 역할                                                                                  |
| ---------- | ------------------------------------------------------------------------------------- |
| **SPF**    | 해당 도메인의 메일을 보낼 수 있는 서버인지 확인                                       |
| **DKIM**   | 전자서명으로 서명 도메인과 메일 변조 여부 확인                                        |
| **DMARC**  | SPF·DKIM 결과와 보낸 사람(From) 도메인의 일치 여부를 확인하고, 실패 시 처리 정책 지정 |
| **S/MIME** | 인증서를 이용해 메일을 서명·암호화                                                    |

---

# 2. SPF

## a. SPF 과정

![](attachments/IMG-20261129134815260.png)

## b. SPF 검증 결과

| 검증 결과           | 대응                                   |
| ------------------- | -------------------------------------- |
| Pass, Neutral, None | Accept (Allow and process the email)   |
| SoftFail, PermError | Flag (Mark as suspicious but allow)    |
| Fail, TempError     | Reject (Immediately discard the email) |

## c. SPF Records

SPF 레코드의 예시를 살펴보고 그 형식을 자세히 분석해 보겠습니다. SPF 레코드 구문에 대한 자세한 정보는 [여기](https://dmarcian.com/spf-syntax-table/)에서 확인할 수 있습니다.

> 1. 예시

```
v=spf1   ip4:127.0.0.1   include:_spf.google.com   -all
(버전)    (허용 IP)         (외부 허용 목록 참조)         (나머지 전부 Fail)
```

이 레코드는 **"`127.0.0.1`과 Google의 SPF 허용 목록에 있는 서버만 우리 도메인의 메일을 보낼 수 있고, 나머지는 실패 처리해라"** 라는 뜻입니다.

| 항목                      | 설명                                                                         |
| ------------------------- | ---------------------------------------------------------------------------- |
| `v=spf1`                  | 이 TXT 레코드가 **SPF 버전 1** 레코드라는 선언입니다. 맨 앞에 있어야 합니다. |
| `ip4:127.0.0.1`           | 허용할 IP주소를 명시적으로 표시                                              |
| `include:_spf.google.com` | 어떤 도메인이 보낼 수 있는지(도메인의 SPF 레코드에 등록된 IP를 허용)         |
| `-all`                    | 앞의 어느 조건에도 맞지 않으면 **Fail**입니다.                               |

> 2. 검사 순서

왼쪽부터 확인

## d. Tools

> 1. dmarcian의 [SPF Surveyor](https://dmarcian.com/spf-survey/)

- DNS 레코드를 시각적으로 확인할 수 있습니다.

![](attachments/IMG-20261129135525034.png)

메인 레코드에는 IP 주소가 명시적으로 표시되어 있지 않지만, 세 개의 도메인이 나열되어 있는 것을 확인하실 수 있습니다. 이 경우, 해당 도메인에서 승인된 모든 IP 주소는 합법적인 발신자로 인식됩니다.

| include 대상                     | 관련 서비스                       |
| -------------------------------- | --------------------------------- |
| `_spf.google.com`                | Google (업무용 메일 등)           |
| `email.chargebee.com`            | Chargebee (구독·결제 관리 서비스) |
| `7168674.spf05.hubspotemail.net` | HubSpot (마케팅·고객관리 서비스)  |

동작 방식

```
tryhackme.com의 SPF
 ├─ include → Google의 SPF     → Google이 등록한 IP들
 ├─ include → Chargebee의 SPF  → Chargebee가 등록한 IP들
 ├─ include → HubSpot의 SPF    → HubSpot이 등록한 IP들
 └─ ~all    → 그 외는 SoftFail
```

> 2. **Google Admin Toolbox** [**Messageheader**](https://toolbox.googleapps.com/apps/messageheader/) 

Google Admin Toolbox의 Messageheader 기능을 사용하면 이메일의 전체 헤더를 통해 전달 세부 정보를 분석할 수 있습니다.

![](attachments/IMG-20261129140239503.png)

예시

SPF 레코드가 ‘SoftFail’로 표시되고 IP가 ‘Unknown!’으로 나타납니다. SoftFail은 발신 메일 서버가 승인된 발신자로 등록되어 있지 않음을 의미하지만, 수신 서버는 이메일을 수락하고 의심스러운 메일로 표시합니다.

## e. 문제

#### Q. Based on TryHackMe's SPF record above, how many domains are authorized to send email on its behalf?

> 위의 TryHackMe의 SPF 레코드를 바탕으로, TryHackMe를 대신하여 이메일을 보낼 수 있도록 승인된 도메인은 몇 개인가요?

- A: 3

#### Q. What is the intended action of an email that returns a `SoftFail` verification result?

> SoftFail 인증 결과를 반환하는 이메일의 의도된 조치는 무엇입니까?

- A: Flag

---

# 3. DKIM

## a. DKIM 과정

![](attachments/IMG-20261129140758864.png)

## b. DKIM Records

> **DKIM 레코드**는 수신 서버가 전자서명을 검증할 때 쓰는 **공개키를 게시한 DNS 레코드**

```
v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A...
```

| 태그      | 의미                                         | 비고                                 |
| --------- | -------------------------------------------- | ------------------------------------ |
| `v=DKIM1` | DKIM 레코드 버전                             | 권장, 쓰면 맨 앞에 위치              |
| `k=rsa`   | 키 종류                                      | 생략하면 `rsa`, `ed25519`도 가능     |
| `p=`      | **공개키** (Base64)                          | **필수**, 값이 비어 있으면 폐기된 키 |
| `h=`      | 허용할 해시 알고리즘                         | 예: `sha256`                         |
| `s=`      | 적용할 서비스 유형                           | 예: `email`, 기본값 `*`              |
| `t=y`     | 테스트 모드                                  |                                      |
| `t=s`     | 서명의 `i=` 도메인이 `d=`와 정확히 같아야 함 | 하위 도메인 불가                     |

DKIM에 대해 더 자세히 알아보고 싶다면 Dmarcian에서 제공하는 훌륭한 자료들을 참고해 보세요. 또한 Dmarcian의 [DKIM Record Checker](https://dmarcian.com/dkim-inspector/) 와 [Validator](https://dmarcian.com/dkim-validator/).도 확인해 보실 수 있습니다.

## C. 스팸 이메일 헤더 예시

> DKIM 검증에서 영구적 오류(`permerror`)가 발생하여 스팸으로 표시된 이메일 헤더의 일부입니다.
>
> 이는 서명이 유효하지 않거나, DNS 레코드가 누락되었거나 잘못되었거나, 중계 서버에서 수정을 가했거나, DKIM 설정에 오류가 있기 때문일 수 있습니다.

![](attachments/IMG-20261129141253203.png)

## d. 문제

#### Q. Based on the sample header above, what is the reason for the `permerror`?

> 위의 샘플 헤더를 바탕으로 볼 때, permerror가 발생한 이유는 무엇일까요?

- A: no key for signature

---

# 4. DMARC

## a. DMARC 과정

> **DMARC(Domain-based Message Authentication, Reporting, and Conformance)** 는 SPF·DKIM 결과가 **사용자에게 보이는 From 도메인과 일치하는지** 확인하고, 실패한 메일의 처리 정책과 보고 방법을 알려 주는 방식입니다.

![](attachments/IMG-20261129141644539.png)

정렬모드

아래 둘 중 **하나만 성립해도 Pass**입니다.

- SPF 통과 **그리고** `MAIL FROM` 도메인이 From 도메인과 정렬
- DKIM 통과 **그리고** `d=` 도메인이 From 도메인과 정렬

| 정렬 모드          | 조건               | 예 (From: `example.com`) |
| ------------------ | ------------------ | ------------------------ |
| Relaxed `r` (기본) | 같은 조직 도메인   | `mail.example.com` 허용  |
| Strict `s`         | 정확히 같은 도메인 | `example.com`만 허용     |

## b. DMARC Records

```
v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc@example.com
```

| 태그               | 의미                    |
| ------------------ | ----------------------- |
| `v=DMARC1`         | 버전 (맨 앞)            |
| `p=`               | 도메인 정책             |
| `sp=`              | 하위 도메인 정책        |
| `adkim=` / `aspf=` | DKIM / SPF 정렬 모드    |
| `rua=`             | 집계 보고서를 받을 주소 |
| `ruf=`             | 실패 보고서를 받을 주소 |

정책(`p=`)

| 값           | 요청하는 처리                | 용도        |
| ------------ | ---------------------------- | ----------- |
| `none`       | 별도 조치 요청 없음          | 모니터링    |
| `quarantine` | 의심 메일로 취급 (스팸함 등) | 단계적 적용 |
| `reject`     | 거부                         | 강한 차단   |

## c. Domain Checker

> dmarcian이 제공하는 또 다른 훌륭한 [도구]([dmarcian Domain Checker](https://dmarcian.com/domain-checker/))로, DMARC, SPF, DKIM 레코드를 검사하여 문제를 파악

![](attachments/IMG-20261129142205843.png)

예시: `microsoft.com`

모든 검사를 통과했습니다. 세부 정보를 클릭하면 각 레코드와 정책을 더 자세히 살펴볼 수 있습니다. 아래 레코드에 표시된 것처럼, DMARC 검사를 통과하지 못한 모든 이메일은 p=reject 정책 태그에 따라 거부됩니다.

## d. 문제

#### Q. Which DMARC policy provides the greatest amount of protection by blocking emails that fail the DMARC check?

> DMARC 검사에 통과하지 못한 이메일을 차단함으로써 가장 강력한 보호 기능을 제공하는 DMARC 정책은 무엇입니까?

- A: p=reject

---

# 5. S/MIME

> **S/MIME(Secure/Multipurpose Internet Mail Extensions)** 은 **인증서와 공개키 암호화**를 이용해 메일을 **전자서명**하거나 **암호화**하는 표준입니다.

## a. 기능

| 기능             | 보장하는 것             |
| ---------------- | ----------------------- |
| **전자서명(CA)** | 인증, 무결성, 부인 방지 |
| **암호화**       | 기밀성                  |

## b. 문제

#### Q. Which S/MIME component ensures that only the intended recipient can read the contents of an email message?

> 다음 중 어떤 S/MIME 구성 요소가 이메일 메시지의 내용을 의도된 수신자만이 읽을 수 있도록 보장합니까?

- A: Encryption (암호화)

---

# 6. Analyzing SMTP Response

이 과제에서는 SMTP 트래픽이 포함된 PCAP 파일을 분석하게 됩니다. Wireshark를 이용한 트래픽 분석에 대한 기본적인 이해와 SMTP Wireshark 필터 및 상태 코드에 대한 지식이 도움이 될 것입니다.

이 과제에 연결된 머신을 배포해 보세요. 준비가 완료되면 분할 화면 보기에 표시됩니다. 그런 다음, 바탕화면에 있는 traffic.pcap 파일을 열어 분석을 시작하세요.

## a. 문제

#### Q. Which Wireshark filter can you use to narrow down your results based on SMTP response codes?

> SMTP 응답 코드를 기준으로 결과를 좁히기 위해 어떤 Wireshark 필터를 사용할 수 있나요?

- A: `smtp.response.code`

![](attachments/IMG-20261129144003000.png)

#### Q. How many packets in the capture contain the SMTP response code `220 Service ready`?

> 캡처된 패킷 중 SMTP 응답 코드 220(서비스 준비 완료)를 포함하는 패킷은 몇 개인가요?

- A: 19

![](attachments/IMG-20261129144233281.png)

#### Q. One SMTP response indicates that an email was blocked by `spamhaus.org`. What response code did the server return?

- A: 553

![](attachments/IMG-20261129144622959.png)

#### Q. Based on the packet from the previous question, what is the full `Response code:` message?

> 이전 질문의 패킷을 바탕으로, 전체 ‘응답 코드: 메시지’는 무엇입니까?

- A: Requested action not taken: mailbox name not allowed (553)

![](attachments/IMG-20261129144906030.png)

#### Q. Search for response code `552`. How many messages were blocked for presenting potential security issues?

> 응답 코드 552를 검색해 보세요. 잠재적인 보안 문제로 인해 차단된 메시지 수는 몇 개인가요?

- A: 6

![](attachments/IMG-20261129145005280.png)

---

# 7. Inspecting Emails and attachments

이 과제에서는 SMTP 상태 코드 및 응답을 넘어, 위 과제에서 캡처한 동일한 트래픽을 사용하여 SMTP 트래픽을 분석하기 시작합니다. 인터넷 메시지 형식([IMF](https://www.wireshark.org/docs/dfref/i/imf.html))을 활용하여 발신자 및 수신자 필드, 콘텐츠 유형, 첨부 파일 등 이메일의 내부 세부 정보를 살펴볼 것입니다.

#### Q. How many SMTP packets are available for analysis?

> 분석에 사용할 수 있는 SMTP 패킷은 몇 개인가요?

- A: 512

![](attachments/IMG-20261129145459436.png)

#### Q. What is the name of the attachment in packet `270`?

- A: document.zip

![](attachments/IMG-20261129145858818.png)

#### Q. According to the message in packet `270`, which Host IP address is not responding, making the message undeliverable?

> 패킷 270에 포함된 메시지에 따르면, 어떤 호스트 IP 주소가 응답하지 않아 메시지가 전달되지 못하고 있습니까?

- A: 212.253.25.152

![](attachments/IMG-20261129150126130.png)

#### Q. By filtering for `imf`, which email client was used to send the message containing the attachment `attachment.scr`?

> 'imf'로 필터링했을 때, 첨부 파일 attachment.scr이 포함된 메시지를 보내는 데 어떤 이메일 클라이언트가 사용되었나요?

- A: Microsoft Outlook Express 6.00.2600.0000

![](attachments/IMG-20261129151154847.png)

`X-Mailer`: 그 메일을 작성해 보낸 프로그램의 이름을 적는 헤더

#### Q. Which type of encoding is used for this potentially malicious attachment?

> 이 잠재적으로 악성인 첨부 파일에는 어떤 종류의 인코딩이 사용되었나요?

- base64

![](attachments/IMG-20261129151342984.png)

---

# 8. How organizations Stop Phishing

## a. 개요

> SPF·DKIM·DMARC와 SMTP 분석에 이어, **이메일 보안을 강화하고 피싱 위험을 줄이는 방법**을 다룹니다.

## b. 기술적 방어

피싱 메일이 **사용자에게 도달하기 전에 탐지·차단**하도록 돕습니다.

| 기술                                                                                                            | 역할                                                               |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [**이메일 필터링**](https://www.spamhaus.org/resource-hub/ip-domain-reputation/)                                | IP·도메인 **평판**을 바탕으로 의심 메일 차단 또는 격리             |
| [**보안 이메일 게이트웨이(SEG)**](https://www.cloudflare.com/learning/email-security/secure-email-gateway-seg/) | 다른 필터가 놓칠 수 있는 **사칭·스푸핑** 등 탐지                   |
| [**링크 재작성**](https://learn.microsoft.com/en-us/defender-office-365/safe-links-about)                       | 의심스럽거나 알 수 없는 URL을 **안전한 경유 URL로 바꿔** 검사·확인 |
| [**샌드박싱**](https://learn.microsoft.com/en-us/defender-office-365/safe-attachments-about)                    | **격리된 가상 환경**에서 링크·첨부 파일의 악성 행위 확인           |

## c. 사용자 대상 도구와 교육

> 기술적 방어가 있어도 **일부 피싱 메일은 사용자에게 도달**하므로, 시각적 안내와 교육이 필요합니다.

| 대책               | 내용                                                            |
| ------------------ | --------------------------------------------------------------- |
| **신뢰·경고 표시** | "외부 발신자", "의심스러운 링크", 신뢰할 수 있는 발신자 표시 등 |
| **피싱 신고**      | 메일 화면에서 의심 메일을 **쉽고 빠르게 신고**                  |
| **보안 인식 교육** | 피싱 식별, 사회공학 기법, 안전한 이메일 사용법 교육             |
| **모의 피싱 훈련** | 통제된 피싱 캠페인으로 교육 효과 점검·강화                      |

## d. 문제

#### Q. A security team wants to implement a control to detect hidden malware inside email attachments. They need a way to analyze suspicious files without risking infection on real systems. Which protective technique would allow them to observe a file's behavior safely?

> 한 보안 팀은 이메일 첨부 파일 내에 숨겨진 악성코드를 탐지하기 위한 통제 수단을 도입하고자 합니다. 이 팀은 실제 시스템이 감염될 위험 없이 의심스러운 파일을 분석할 수 있는 방법이 필요합니다. 어떤 보호 기술을 사용하면 파일의 동작을 안전하게 관찰할 수 있을까요?

- A: sandboxing
