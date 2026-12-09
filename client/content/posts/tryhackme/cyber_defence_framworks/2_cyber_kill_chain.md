---
slug: tryhackme-cyber-kill-chain
x: -150
y: 0
title: <tryhackme> Cyber Kill Chain
description: tryhackme Cyber Kill Chain 문제 풀이
date: 2026-11-28
tags:
  - soc
  - tryhackme
  - cyber kill chain
cover: Cyber kill Chain
---

# 1. introduction

## a. 개요

원래 군사 개념에서 출발한 Kill Chain을 Lockheed Martin이 2011년 사이버보안에 맞게 적용한 프레임워크로, 사이버 공격의 각 단계를 정의하고 보안팀이 공격자를 어느 지점에서 탐지·차단할 수 있는지 보여줍니다. [crowdstrike](https://www.crowdstrike.com/cybersecurity-101/cyber-kill-chain/)

공격자의 초기 정찰부터 최종 목표 달성까지 사이버 공격을 순차적 단계로 분해하며, 방어자에게 침입이 어떻게 전개되는지 이해하고 어디서 차단할 수 있는지 구조적인 방법을 제공합니다. [fortra](https://www.fortra.com/resources/knowledge-base/what-cyber-kill-chain)

## b. 7단계 공격 흐름

| 단계 | 이름                                  | 설명                                                      |
| ---- | ------------------------------------- | --------------------------------------------------------- |
| 1️⃣   | **Reconnaissance (정찰)**             | 타겟 조사, 취약점 파악, 이메일·시스템 정보 수집           |
| 2️⃣   | **Weaponization (무기화)**            | 수집한 정보를 바탕으로 악성코드·익스플로잇 제작           |
| 3️⃣   | **Delivery (전달)**                   | 이메일, USB, 웹 등을 통해 무기를 타겟에게 전송            |
| 4️⃣   | **Exploitation (익스플로잇)**         | 취약점을 실제로 트리거해 코드 실행                        |
| 5️⃣   | **Installation (설치)**               | 백도어·RAT 등 악성코드를 시스템에 설치하여 지속성 확보    |
| 6️⃣   | **Command & Control (C2)**            | 외부 서버와 통신 채널을 열어 공격자가 원격 제어           |
| 7️⃣   | **Actions on Objectives (목표 실행)** | 데이터 탈취, 랜섬웨어 배포, 시스템 파괴 등 최종 목적 달성 |

> **핵심 원칙:** 공격자는 목표를 달성하기 위해 7단계를 **반드시 순서대로** 모두 완료해야 합니다. 따라서 어느 한 단계에서든 차단하면 공격 전체를 막을 수 있습니다. [jumpcloud](https://jumpcloud.com/it-index/what-is-a-cyber-kill-chain)

## c. 왜 중요한가?

- **랜섬웨어·APT 대응** — 공격 패턴을 단계별로 이해해 사전 방어 가능
- **보안 갭 식별** — 현재 인프라에서 어느 단계의 통제가 부족한지 파악
- **직무별 활용** — SOC 애널리스트, 위협 헌터, 인시던트 리스폰더 모두가 침입 시도를 단계적으로 인식하고 공격자의 의도를 파악하는 데 활용

## d. 한계점

탈취된 자격증명을 이용한 공격(크리덴셜 스터핑 등)이나 웹 기반 공격은 이 프레임워크로 탐지하기 어렵고, 사전 정찰을 거의 하지 않는 공격자도 놓칠 수 있습니다. [crowdstrike](https://www.crowdstrike.com/cybersecurity-101/cyber-kill-chain/)

더 세부적인 분석이 필요할 경우 **MITRE ATT&CK** 프레임워크와 함께 사용하는 것이 좋습니다. Cyber Kill Chain이 7단계의 고수준(high-level) 흐름을 다룬다면, MITRE ATT&CK는 각 단계의 구체적인 기술·전술(TTP)을 상세히 다룹니다. [splunk](https://www.splunk.com/en_us/blog/learn/cyber-kill-chains)

---

## 2. Reconnaissance(정찰)

## a. 개요

> Cyber Kill Chain의 **첫 번째 단계**로, 공격자가 타겟에 대한 정보를 수집하고 계획을 세우는 단계입니다. 인프라 구조, 직원 정보, 비즈니스 프로세스, 노출된 기술 등을 수집하며, **대부분 피탐지 없이 조용히 진행**됩니다.

## b. 정찰 유형

| 유형                      | 설명               | 예시                                                   |
| ------------------------- | ------------------ | ------------------------------------------------------ |
| Passive Recon (수동 정찰) | 타겟과 직접 접촉 X | WHOIS 조회, SNS 스크래핑, 유출 데이터 검토, OSINT      |
| Active Recon (능동 정찰)  | 타겟과 직접 접촉   | 소셜 엔지니어링, 포트 스캐닝, 배너 그래빙, 서비스 탐색 |

- 정찰은 공격 성공률을 결정짓는 가장 중요한 초기 단계
- 능동 정찰(포트 스캐닝 등)은 로그에 흔적이 남을 수 있어 탐지 가능성이 있음

## c. OSINT (Open-Source Intelligence)

> 공개된 정보 소스를 통해 타겟 정보를 수집하는 기법으로 정찰의 핵심 수단입니다.

- 검색 엔진
- 온/오프라인 미디어
- 소셜 미디어 계정
- 온라인 포럼 및 블로그
- 공공 기록 데이터베이스
- WHOIS 및 기술 데이터

## d. 이메일 하베스팅 (Email Harvesting)

> 공개·유료·무료 서비스에서 이메일 주소를 수집하는 과정으로, **피싱 공격의 사전 준비**로 활용됩니다.

| 도구                | 설명                                                           |
| ------------------- | -------------------------------------------------------------- |
| **theHarvester**    | 이메일, 이름, 서브도메인, IP, URL 등을 여러 공개 소스에서 수집 |
| **Hunter.io**       | 도메인 기반 연락처 정보(이메일) 검색                           |
| **OSINT Framework** | 카테고리별로 정리된 OSINT 도구 모음, 웹 기반                   |

## e. 문제

#### Q. What is the name of the Intel Gathering Tool that is a web-based interface to the common tools and resources for open-source intelligence?

##### 답: **OSINT Framework**

카테고리별로 정리된 OSINT 도구 모음을 웹 기반 인터페이스로 제공합니다.

- 사이트: [osintframework.com](https://osintframework.com/)

What is the definition for the email gathering process during the stage of reconnaissance?

##### 답: Email Harvesting

---

# 3. Weaponization(무기화)

## a. 개요

> 정찰 단계에서 수집한 정보를 바탕으로 **실제 공격에 사용할 무기(악성코드·익스플로잇)를 제작**하는 단계입니다.

- 일반 공격자: 자동화 툴 사용 or **다크웹에서 구매**
- 고급 공격자(APT, 국가 지원 그룹): **커스텀 악성코드 직접 제작** → 탐지 회피 목적

## b. 핵심 용어 정리

| 용어                     | 설명                                                        |
| ------------------------ | ----------------------------------------------------------- |
| **Malware (악성코드)**   | 시스템을 손상·방해하거나 무단 접근하기 위해 설계된 프로그램 |
| **Exploit (익스플로잇)** | 애플리케이션·시스템의 취약점을 이용하는 코드나 프로그램     |
| **Payload (페이로드)**   | 공격자가 시스템에서 실행하는 실제 악성 코드                 |

## c. 주요 무기화 전술

| 전술                 | 설명                                                             |
| -------------------- | ---------------------------------------------------------------- |
| **악성 Office 문서** | 매크로(VBA 스크립트)가 삽입된 Word·Excel 파일 제작               |
| **감염 USB 배포**    | 웜(Worm)이 심긴 USB를 공공장소에 배포                            |
| **C2 인프라 구축**   | 피해자 PC에서 명령 실행·추가 페이로드 전달을 위한 C&C 서버 셋업  |
| **백도어 삽입**      | 보안 메커니즘을 우회해 시스템에 지속적으로 접근 가능한 통로 확보 |
| **피싱 템플릿 제작** | 정상적으로 보이는 피싱 이메일 또는 OAuth 동의 앱 위장            |

## d. 대응책

- **매크로 비활성화**, **이메일 첨부파일 필터링**, **EDR 솔루션** 등이 주요 대응책
- 커스텀 악성코드일수록 **기존 시그니처 기반 백신으로 탐지 불가** → 행위 기반 탐지 필요

## e. 문제

#### Q. What is the term for automated scripts embedded in Microsoft Office documents that can be used to perform tasks or exploited by attackers for malicious purposes?

> Microsoft Office 문서에 삽입되어 작업을 수행하는 데 사용되거나, 공격자가 악의적인 목적으로 악용할 수 있는 자동화된 스크립트를 일컫는 용어는 무엇입니까?

##### 답: macro

---

# 4. Delivery(전달)

## a. 개요

> 무기화 단계에서 만든 **페이로드(악성코드)를 타겟 환경에 실제로 전달**하는 단계입니다. 공격자는 다양한 전달 방법 중 상황에 맞는 것을 선택합니다.

---

## b. 주요 전달 방법

> 1. 피싱 이메일 (Phishing Email)

정찰 단계에서 수집한 정보를 바탕으로 악성 링크 또는 첨부파일이 포함된 이메일 발송

| 유형               | 설명                                |
| ------------------ | ----------------------------------- |
| **Phishing**       | 불특정 다수를 대상으로 한 피싱      |
| **Spear Phishing** | 특정 개인·조직을 정밀 타겟팅한 피싱 |

> 2. USB 드롭 (USB Drop)

악성코드가 담긴 USB를 물리적으로 타겟 근처에 배포

- 카페, 주차장, 길거리 등 공공장소에 USB 방치
- **고급 기법:** 회사 로고를 USB에 인쇄 후 고객인 척 선물로 우편 발송 → 신뢰도 높은 사회공학적 공격

> 3. 워터링 홀 (Watering Hole Attack)

- 물웅덩이에 독 타는 방식 (타겟 그룹이 자주 방문하는 웹사이트를 침해해 악성코드를 심는 방식)
- 피해자가 평소처럼 사이트 방문 → 자동으로 악성코드 다운로드 (**Drive-by Download**)
- 예시: 가짜 브라우저 확장 프로그램 설치를 유도하는 악성 팝업

---

## c. 대응책

- 이메일 필터링 및 SPF·DKIM·DMARC 설정
- USB 포트 차단 정책
- 웹 프록시·URL 필터링
- 사용자 보안 인식 교육 (의심스러운 링크·첨부파일 주의)

## d. 문제

#### Q. What do you call an attack targeting a specific group by infecting their frequently visited website?

> 특정 집단이 자주 방문하는 웹사이트를 감염시켜 해당 집단을 표적으로 삼는 공격을 무엇이라고 부르나요?

---

## 5. Exploitation

## a. 개요

> 공격자의 코드가 **타겟 시스템에서 실제로 실행**되는 단계입니다. 취약점을 이용해 시스템에 최초 접근권을 획득하며, 이후 권한 상승이나 내부 이동(Lateral Movement)으로 이어집니다.

## b. 주요 익스플로잇 기법

| 기법                 | 설명                                                                                |
| -------------------- | ----------------------------------------------------------------------------------- |
| **악성 매크로 실행** | 피싱 이메일로 전달된 Office 문서 열 때 매크로 자동 실행 → 랜섬웨어 등 악성코드 동작 |
| **Zero-day Exploit** | 아직 알려지지 않은 미패치 취약점 악용 → 초기 탐지 거의 불가능                       |
| **Known CVE 악용**   | 공개된 취약점(CVE) 중 타겟이 패치하지 않은 것을 공격                                |

## c. 접근 후 추가 행동

시스템 접근 성공 후 공격자가 취할 수 있는 행동:

- **권한 상승 (Privilege Escalation)** — 일반 사용자 권한 → 관리자 권한 획득
- **수평 이동 (Lateral Movement)** — 내부 네트워크의 다른 시스템으로 이동·확산

## d. 탐지 징후 (IoC)

익스플로잇 발생 시 나타날 수 있는 이상 징후:

- 🔴 **예상치 못한 프로세스 생성** (Unexpected Process Spawns)
- 🔴 **레지스트리 변경 또는 새로운 서비스 생성**
- 🔴 **시스템 로그에서 의심스러운 커맨드라인 인자 발견**

## e. 대응책

- **Zero-day**는 패치 자체가 없으므로 사전 차단이 사실상 불가능 → 행위 기반 탐지 필수
- **CVE 관리**가 핵심 방어책 → 정기적인 패치 관리(Patch Management) 중요
- 이 단계부터 **EDR·SIEM 로그 모니터링**이 탐지의 핵심 수단

---

# 6. Installation(설치)

## a. 개요

> 공격자가 시스템에 대한 **지속적인 접근(Persistence)을 확보**하는 단계입니다. 연결이 끊기거나 초기 접근이 제거되거나 시스템이 패치되더라도 **다시 접속할 수 있는 백도어를 심습니다.**

## b. 지속성 확보 방법 (Persistence Techniques)

> 1. 웹 셸 (Web Shell)

- ASP, PHP, JSP 등 웹 언어로 작성된 악성 스크립트를 웹 서버에 설치
- `.php`, `.asp`, `.jsp` 등 일반 웹 파일과 형식이 같아 **탐지가 어려움**
- 정상 파일로 오인될 가능성 높음

> 2. 백도어 설치 (Meterpreter)

- **Meterpreter**: Metasploit Framework의 페이로드
- 공격자가 피해자 PC를 **원격에서 인터랙티브 셸로 제어** 가능
- 악성 코드 실행, 파일 접근 등 광범위한 원격 조작 가능

> 3. Windows 서비스 생성·변조 (T1543.003)

- 악성 스크립트·페이로드를 **Windows 서비스로 등록**해 정기 실행
- 사용 도구: `sc.exe`, `Reg`
- **위장(Masquerade)** 기법으로 OS나 정상 소프트웨어 서비스명을 사칭

> 4. 레지스트리 Run 키 / 시작 폴더 등록 (T1547.001)

- 레지스트리 `Run` 키 또는 시작 프로그램 폴더에 페이로드 등록
- **사용자 로그인 시마다 자동 실행**
- 개별 사용자 계정용 / 시스템 전체 적용 두 가지 위치 존재

## c. 탐지 회피 기법

> 1. Timestomping (타임스톰핑, T1070.006)

악성 파일의 **타임스탬프를 조작**해 정상 파일처럼 위장

| 조작 가능한 타임스탬프 | 설명                 |
| ---------------------- | -------------------- |
| **Modified**           | 파일 수정 시간       |
| **Accessed**           | 파일 접근 시간       |
| **Created**            | 파일 생성 시간       |
| **Changed**            | 메타데이터 변경 시간 |

→ 포렌식 수사관이 타임라인 분석 시 **악성 파일을 정상으로 오인**하게 만듦

## d. 대응책

- 웹 서버 파일 무결성 모니터링 (FIM)
- 레지스트리·서비스 변경 감지 (EDR)
- 의심스러운 시작 프로그램 주기적 점검
- 포렌식 시 타임스탬프만 믿지 말고 다각도 분석 필요

## e. 문제

#### Q. What technique is used to modify file time attributes to hide new or changes to existing files?

##### 답: Timestomping

#### Q. What malicious script can be planted by an attacker on the web server to maintain access to the compromised system and enables the web server to be accessed remotely?

> 공격자가 침해된 시스템에 대한 접근 권한을 유지하고 웹 서버에 원격으로 접속할 수 있도록 하기 위해 웹 서버에 어떤 악성 스크립트를 심을 수 있습니까?

##### 답: Web Shell

---

# 7. Control & Command

## a. 개요

> 악성코드가 설치된 피해자 PC와 공격자 서버 사이에 **원격 제어 채널을 개설**하는 단계입니다.

- C2 Beaconing = 감염된 호스트가 C2 서버에 **주기적으로 신호를 보내며** 통신을 유지하는 것

## b. C2 통신 방식의 변화

| 시대 | 방식                          | 현황                                             |
| ---- | ----------------------------- | ------------------------------------------------ |
| 과거 | **IRC (Internet Relay Chat)** | 현대 보안 솔루션이 쉽게 탐지 → 사실상 사용 안 함 |
| 현재 | HTTP/HTTPS, DNS 등            | 정상 트래픽으로 위장해 탐지 회피                 |

## c. 주요 C2 채널

> 1. HTTP/HTTPS (포트 80/443)

- 일반 웹 트래픽과 **섞여서** 악성 통신을 위장
- 방화벽이 80/443 포트를 기본적으로 허용하므로 **차단 어려움**
- HTTPS는 암호화까지 되어 있어 내용 분석도 까다로움

> 2. DNS Tunneling

- DNS 프로토콜을 통신 수단으로 악용 (DNS 쿼리 안에 데이터를 숨겨 통신)
- 감염된 호스트가 공격자 소유의 DNS 서버로 **지속적인 DNS 요청**을 보냄
- DNS 트래픽은 대부분 허용되어 있어 **탐지 회피에 효과적**

## d. 대응책

- **비정상적인 DNS 쿼리 패턴** 모니터링 (DNS Tunneling 탐지)
- **IDS/IPS**로 비콘 패턴(주기적 통신) 탐지
- **트래픽 분석(DPI)** 으로 정상 트래픽 속 악성 통신 식별
- **Threat Intelligence** 기반 C2 서버 IP/도메인 차단

## e. 문제

#### Q. What is the C2 communication where the victim makes regular DNS requests to a DNS server and domain which belong to an attacker.

> 피해자가 공격자에게 속한 DNS 서버와 도메인에 정기적으로 DNS 요청을 보내는 C2 통신이란 무엇인가요? 

---

## 8. Actions on Objectives

## a. 개요

> Cyber Kill Chain의 **마지막 단계**로, 공격자가 6단계를 거쳐 확보한 접근권으로 **최초 목표를 실제로 실행**하는 단계입니다. 이 단계에서 공격자는 키보드로 직접 시스템을 조작합니다.

- 이 단계까지 도달했다면 **이미 심각한 피해가 발생한 상태**
- 때문에 앞선 1~6단계에서 **조기 탐지·차단이 핵심**

## b. 주요 공격 행동

| 행동                      | 설명                                                                 |
| ------------------------- | -------------------------------------------------------------------- |
| **자격증명 수집**         | 사용자 계정 정보(ID·PW) 탈취                                         |
| **권한 상승**             | 일반 워크스테이션에서 도메인 관리자 권한까지 획득 (잘못된 설정 악용) |
| **내부 정찰**             | 내부 소프트웨어와 상호작용하며 추가 취약점 탐색                      |
| **수평 이동**             | 내부 네트워크의 다른 시스템으로 확산                                 |
| **데이터 수집·유출**      | 민감한 데이터 수집 후 외부로 반출 (Exfiltration)                     |
| **백업·섀도우 카피 삭제** | 복구 수단 제거 → 랜섬웨어 공격 시 주로 사용                          |
| **데이터 덮어쓰기·손상**  | 데이터 파괴로 업무 마비 유도                                         |

> **Shadow Copy**: Microsoft의 파일 백업·스냅샷 기술로, 공격자는 복구를 막기 위해 이를 우선적으로 삭제합니다.

## c. 공격 목적별 분류

| 목적               | 해당 행동                       |
| ------------------ | ------------------------------- |
| **스파이활동**     | 자격증명 수집, 데이터 유출      |
| **랜섬웨어**       | 백업 삭제, 데이터 암호화·손상   |
| **내부 침투 확대** | 권한 상승, 수평 이동, 내부 정찰 |

## d. 대응책

- **최소 권한 원칙(Least Privilege)** 적용
- **DLP(Data Loss Prevention)** 로 데이터 유출 감지
- **백업의 오프라인·격리 보관** (랜섬웨어 대비)
- **네트워크 세그멘테이션** 으로 수평 이동 차단

## e. 문제

#### Q. What technology is included in Microsoft Windows that can create backup copies or snapshots of files or volumes on the computer, even when they are in use?

> Microsoft Windows에는 컴퓨터에 있는 파일이나 볼륨이 사용 중일 때도 해당 파일이나 볼륨의 백업 사본이나 스냅샷을 생성할 수 있는 어떤 기술이 포함되어 있습니까? 

- A: Shadow Copy

---

## 9. pratice(실습)

## 1. 개요

> 6개 항목을 각 단계에 맞게 매칭하기

![359](attachments/IMG-20261126150316523.png)

- exploit public-facing application
- data from local system
- powershell
- dynamic linker hijacking
- spearphishing attachment
- fallback channels

## 2. 풀이

| 단계                         | 항목                                | 이유                                                      |
| ---------------------------- | ----------------------------------- | --------------------------------------------------------- |
| **1. Weaponization**         | `powershell`                        | PowerShell 스크립트로 페이로드를 제작하고 준비하는 단계   |
| **2. Delivery**              | `spearphishing attachment`          | 악성 첨부파일이 담긴 스피어피싱 메일로 페이로드 전달      |
| **3. Exploitation**          | `exploit public-facing application` | 외부에 노출된 애플리케이션의 취약점을 악용해 코드 실행    |
| **4. Installation**          | `dynamic linker hijacking`          | 동적 링커를 가로채 악성 라이브러리를 로드시켜 지속성 확보 |
| **5. Command & Control**     | `fallback channels`                 | 기본 C2 채널이 막혔을 때를 대비한 대체 통신 채널          |
| **6. Actions on Objectives** | `data from local system`            | 로컬 시스템에서 데이터를 수집해 유출하는 최종 목표        |

##### 답: `THM{7HR347_1N73L_12_4w35om3}`
