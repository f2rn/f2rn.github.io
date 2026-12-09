---
slug: tryhackme-phishing-analysis-tool
x: 130
y: 90
title: <tryhackme> Phishing Analysis Tool
description: tryhackme Phishing Analysis Tool 문제 풀이
date: 2026-11-29
tags:
  - soc
  - tryhackme
  - solved
  - phishing analysis
cover: Phishing Analysis
---

# 1. Introduction

## a. 개요

- **이전 학습:** 앞의 두 룸에서 이메일 헤더·본문 분석 기초와, 원본 소스로 링크·첨부파일을 조사하는 법을 배움
- **이번 룸:** 더 깊이 분석할 수 있는 **도구**를 익히고, **실제 피싱 사례 3건**을 조사

## b. 학습 목표

1. 이메일 분석 시 **수집해야 할 정보** 이해
2. 효과적인 **이메일 조사 도구** 학습
3. **평판 조회**를 포함한 IP·URL 분석
4. 피싱 사례 조사로 분석 능력 강화

# 2. Identifying Artifact

> 첫 목표는 메일의 **정상 여부와 의도**를 판단할 핵심 단서(**아티팩트**)를 모으는 것입니다. 이 정보는 평판 조회, 위협 인텔리전스 검색, 행위 분석의 바탕이 됩니다.

## a. 헤더

| 항목          | 확인 내용                                    |
| ------------- | -------------------------------------------- |
| 발신자 이메일 | 메일이 어디서 왔는가                         |
| 발신자 IP     | 출발지 IP와 역방향 조회(reverse lookup) 결과 |
| 제목          | 긴급함이나 행동 요구가 있는가                |
| 수신자 이메일 | 누구에게 보냈는가 (To/CC/BCC)                |
| Reply-To      | 답장이 어디로 가는가                         |
| 날짜·시간     | 언제 보냈는가                                |

## b. 본문

| 항목           | 확인 내용                                          |
| -------------- | -------------------------------------------------- |
| URL·하이퍼링크 | 모든 링크를 찾고, 단축 URL은 펼쳐 실제 목적지 확인 |
| 첨부파일 이름  | 파일명이나 확장자가 수상한가                       |
| 첨부파일 해시  | 해시값을 만들어 위협 인텔리전스에서 조회           |

# 3. Email Header Analysis

> 숨은 정보는 헤더에 있고, 이제 도구로 더 쉽게 추출하는 법을 배우자

## a. Mail Header 분석

[Messageheader](https://toolbox.googleapps.com/apps/messageheader/analyzeheader)

![](attachments/IMG-20261128200133969.png)

[Message Header Analyzer](https://mha.azurewebsites.net/)

![](attachments/IMG-20261128200217289.png)

## b. IP 및 URL 분석

[IPinfo](https://ipinfo.io/)

![](attachments/IMG-20261128200320008.png)

[URLScan.io](https://urlscan.io/)

![](attachments/IMG-20261128200344494.png)

[IP & Domain Reputation Center](https://talosintelligence.com/reputation_center/)

![](attachments/IMG-20261128200414458.png)

## c. 문제

#### Q. According to the Messageheader analysis shown in this task, what is the SPF result for the email?

> 이 과제에 제시된 메시지 헤더 분석에 따르면, 해당 이메일의 SPF 결과는 무엇입니까?

- A: pass (Messageheader 결과 참조)

# 4. Email Body Analysis

## a. 하이퍼 링크

> 1. 링크를 마우스 오른쪽 버튼으로 클릭한 다음 ‘링크 주소 복사’를 선택하는 것만큼 간단할 수 있습니다. 이렇게 하면 실제로 해당 링크를 따라 목적지 페이지로 이동하지 않고도 URL을 안전하게 확인할 수 있습니다.

![](attachments/IMG-20261128201142308.png)

> 2. URL 추출 도구

[URL extraction tool](https://www.convertcsv.com/url-extractor.htm)
[CyberChef](<https://gchq.github.io/CyberChef/#recipe=Extract_URLs(false,false,false)>)

![](attachments/IMG-20261128201250904.png)

## b. 첨부파일

> 1.  실험실용 컴퓨터나 샌드박스 같은 통제된 환경에서만 다운로드해야 함. 파일 확보 후 리눅스 환경에서 sha256sum 명령어와 같은 도구를 사용하여 해시 값을 생성한 뒤, 이를 바탕으로 추가 분석 및 평판 검사를 수행

![](attachments/IMG-20261128201427777.png)

> 2. 해시 값을 확보했다면, 여러 사이트에서 첨부 파일을 안전하게 분석할 수 있습니다.

해시값 분석:  [IP & Domain Reputation Center](https://talosintelligence.com/reputation_center/)

![](attachments/IMG-20261128201540649.png)

[VirusTotal](https://www.virustotal.com/gui/) 은 분석가들이 수십 개의 보안 업체에서 제공하는 데이터를 활용해 파일, URL, IP 주소 및 도메인의 평판을 확인할 수 있게 해주는 널리 사용되는 도구입니다.

![](attachments/IMG-20261128201652165.png)

## c. 문제

#### Q. What command can you use in a Linux environment to obtain the `SHA256` hash value of an attachment?

> 리눅스 환경에서 첨부 파일의 SHA256 해시 값을 구하려면 어떤 명령어를 사용할 수 있나요?

- A: sha256sum

# 5. Malware Sandboxs

> 악성코드 샌드박스: 의심스러운 이메일의 첨부 파일을 업로드하면, 해당 파일이 접속을 시도하는 URL, 다운로드하는 추가 페이로드, 그리고 기타 침해 지표(IOC)를 파악할 수 있습니다.

## a. 종류

[ANY.RUN](https://app.any.run/)

분석가가 의심스러운 파일과 URL을 안전하게 실행하고 실시간으로 관찰할 수 있게 해주는 대화형 악성코드 샌드박스

![](attachments/IMG-20261128202022983.png)

[Hybrid Analysis](https://hybrid-analysis.com/)

무료 악성코드 분석 샌드박스입니다. 이 도구는 시스템 변경 사항, 네트워크 활동, 침해 지표(IoC) 등을 포함하여 파일의 동작에 대한 상세한 정보를 제공함으로써, 분석가가 악성 파일의 잠재적 영향을 더 잘 이해할 수 있도록 돕습니다.

![655](attachments/IMG-20261128202153615.png)

[JOESandbox](https://www.joesandbox.com/)

이 도구는 의심스러운 파일과 URL에 대해 정적 분석과 동적 분석을 모두 수행합니다. 또한 행동 양상, 침해 지표, 위협 분류를 강조하여 보여주는 포괄적인 보고서를 생성합니다.

![](attachments/IMG-20261128202253154.png)

# 6. Using Phishing Tool

## a. 개요

> [PhishTool](https://www.phishtool.com/)은 **피싱 조사를 간소화하는 보안 전문가용 플랫폼**으로, 의심 메일 분석의 수작업을 상당 부분 **자동화**합니다.

## b. 단서 모으기

PhishTool에 이메일을 업로드하면, 두 번째 과제에서 다뤘던 유용한 정보들을 다수 확인할 수 있습니다. 도구 오른쪽에는 수신함에서 볼 수 있는 것과 유사한 렌더링된 HTML 보기, 원본 HTML, 그리고 메시지 소스도 표시됩니다.

![](attachments/IMG-20261128202534211.png)

## c. 추가 분석

PhishTool 상단의 탭을 탐색하면 인증 결과, 전송 경로, 포함된 URL 등 이메일의 주요 구성 요소를 분석할 수 있습니다. 이메일에 첨부 파일이 포함된 경우, 플랫폼 내에서 직접 해당 파일을 검토하고 분석할 수 있어 한 곳에서 메시지에 대한 포괄적인 정보를 확인할 수 있습니다.

![](attachments/IMG-20261128202618162.png)

PhishTool의 두드러진 기능 중 하나는 VirusTotal과의 연동으로, 이를 통해 도구를 벗어나지 않고도 평판 및 탐지 결과를 확인할 수 있습니다. 이러한 원활한 연동을 통해 외부 정보를 워크플로우에 직접 반영함으로써 조사 속도를 높일 수 있습니다.

![](attachments/IMG-20261128202654614.png)

## d. 사건 해결

분석이 완료되면 PhishTool을 통해 조사 결과를 공식적으로 문서화할 수 있습니다.

![](attachments/IMG-20261128202729882.png)

## e. 문제

#### Q. According to the VirusTotal analysis from above, which vendor categorized the URLs as phishing?

> 위에서 언급한 VirusTotal 분석 결과에 따르면, 어떤 업체가 해당 URL들을 피싱으로 분류했나요?

- A: SafeToOpen

# 7. Your Account is on Hold

## a. 나의 역할

- **레벨 1 SOC 분석가**: 사용자가 신고한 피싱·스팸 메일을 식별하는 **1차 방어선**
- 동료들이 상위로 전달한(escalated) 의심 메일 여러 건 분석

## b. 목표

- 메일을 꼼꼼히 검토해 **핵심 지표**를 추출하고 **악성 활동의 흔적** 식별
- 결과는 팀이 비슷한 위협을 막는 **탐지 규칙**을 만드는 데 활용

## c. 시작 방법

1. **`Start Lab Machine`** 버튼을 눌러 실습 머신 실행
2. 분할 화면이 로드되면 바탕화면의 **`Phish3Case1.eml`** 파일 열기
3. **헤더와 본문**을 검토하며 이 룸에서 배운 분석 기법 적용

## d. 분석 체크리스트

- **헤더:** 발신자 이메일·IP, Reply-To, 수신자, 제목, 날짜·시간
- **본문:** URL(단축 URL 확장), 첨부파일 이름·해시

## e. 문제

![305](attachments/IMG-20261128203327452.png)

#### Q. What reputable brand is this email tailored to impersonate?

- A: Netflix

#### Q. Based on the email headers, who is the intended recipient of this message?

- A: `redacted@yahoo.com`

#### Q. In Thunderbird mail use `View` → `Message Source`. What is the `Received: from` IP address?

- A: 10.197.37.234

![](attachments/IMG-20261128203512625.png)

#### Q. Check out the `Return-Path` field in the message source. What would you consider a domain of interest based on this field?

- A: `etekno.xyz`

#### Q. Investigate the `UPDATE ACCOUNT NOW` button. What is the shortened URL?

- A:`https://t.co/yuxfZm8KPg?amp=3D1`

![](attachments/IMG-20261128204035208.png)

# 8. Update Payment Details

> 실습: ANY.RUN으로 악성 첨부파일 조사

## a. 실습(개요)

- **대상:** Netflix **결제 정보 업데이트 알림**으로 위장한 의심 피싱 메일
- **도구:** [제공된 ANY.RUN 샌드박스](https://app.any.run/tasks/8bfd4c58-ec0d-4371-bfeb-52a334b69f59)

## b. 확인할 것

| 항목            | 내용                              |
| --------------- | --------------------------------- |
| 파일 행위       | 첨부파일이 어떻게 실행되는가      |
| 시스템 상호작용 | 어떤 프로세스와 파일을 건드리는가 |
| 네트워크 활동   | 어떤 도메인·IP에 접속하는가       |
| 침해 지표(IOC)  | 악성 활동의 단서가 무엇인가       |

## c. 문제

#### Q. How does ANYRUN classify this suspected phishing email?

> ANYRUN은 이 피싱 의심 이메일을 어떻게 분류하나요?

- A: Suspicious activity (상단 참조)

![](attachments/IMG-20261128205428670.png)

#### Q. What is the name of the malicious PDF attachment?

> 악성 PDF 첨부 파일의 이름은 무엇입니까?

- A: Payment-updateid.pdf

![](attachments/IMG-20261128205455050.png)

#### Q. What is the MD5 hash of the PDF file from Q2?

- A: 4a2775eae2ebef41901a3f08d3b857c8

![](attachments/IMG-20261128205555512.png)

#### Q. The PDF attachment contains a malicious URL. What URL is shown in the Processes tab on the right?

> 첨부된 PDF 파일에 악성 URL이 포함되어 있습니다. 오른쪽의 ‘프로세스’ 탭에는 어떤 URL이 표시되어 있나요?

- A: `https://lihi1.com/JqdmJ`

![](attachments/IMG-20261128205730551.png)

#### Q. Navigate to the Connections (or DNS Requests) tab. Which IP does the domain from Q4 resolve to?

> ‘연결(또는 DNS 요청)’ 탭으로 이동합니다. Q4에 언급된 도메인은 어떤 IP 주소로 해결됩니까?

- A: 35.244.149.249

![](attachments/IMG-20261128210805693.png)

# 9. Excel Executable

이 과제에서는 ANYRUN을 사용하여 조사를 계속 진행하며, 피싱 의심 첨부 파일에 대한 또 다른 샌드박스 분석에 중점을 둡니다. 실행 결과를 검토하여 프로세스 활동, 네트워크 연결, 침해 징후 등 주목할 만한 동작을 파악하십시오. 이러한 분석 결과를 바탕으로 해당 파일이 어떻게 작동하는지, 그리고 무엇이 이 파일을 악성 파일로 만드는지 더 잘 이해하십시오.

> 참고: 이 과제에서 언급된 도메인, URL 및 IP 주소는 과거에 실제 악성 콘텐츠를 호스팅한 적이 있으며, 여전히 위험을 초래할 수 있습니다. 통제된 실험실 환경 밖에서는 해당 항목에 접근하거나 상호작용하지 마십시오.

## a. 문제

#### Q. What is the file name of the malicious Excel attachment?

> 악성 엑셀 첨부 파일의 파일 이름은 무엇입니까?

- A: EXCEL.EXE

![](attachments/IMG-20261129132406537.png)

#### Q. What suspicious process is created after the attachment is launched?

> 첨부 파일을 실행한 후 어떤 의심스러운 프로세스가 생성되나요?

- A: EQNEDT32.EXE

#### Q. Select the process and open its details ("More Info" menu). What is the full path to the malicious binary?

> 프로세스를 선택하고 세부 정보를 엽니다(“추가 정보” 메뉴). 악성 바이너리의 전체 경로는 무엇입니까?

- A: C:\Program Files\Common Files\Microsoft Shared\EQUATION\EQNEDT32.EXE"

![](attachments/IMG-20261129132725240.png)

#### Q. What vulnerability (CVE ID) does this malicious file attempt to exploit?

> 이 악성 파일은 어떤 취약점(CVE ID)을 악용하려고 합니까?

- A: CVE-2017-11882

#### Q. Next, the malicious file downloads COVID-themed malware. What domain was it downloaded from (e.g., malware.thm)?

> 다음으로, 이 악성 파일은 코로나19를 주제로 한 악성코드를 다운로드합니다. 어떤 도메인에서 다운로드되었나요(예: malware.thm)?

- A: biz9holdings.com

![](attachments/IMG-20261129133220174.png)

#### Q. What network threat is associated with the download?

> 이 다운로드와 관련된 네트워크 위협은 무엇입니까?

- A: ET INFO Suspicious GET Request with Possible COVID-19 URI M1

![](attachments/IMG-20261129133403356.png)

URI에 COVID 관련 네트워크 요청이 있었기 때문에
