---
slug: tryhackme-pyramid-of-pain
x: -300
y: 200
title: <tryhackme> Pyramid of Pain
description: tryhackme Pyramid of Pain 문제 풀이
date: 2026-11-27
tags:
  - soc
  - tryhackme
  - pyramid of pain
cover: Pyramid of Pain
---

# 0. Introduction

> 방어자가 어떤 침해지표(IoC)나 공격 특징을 탐지·차단할 때, **공격자가 이를 바꾸기가 얼마나 괴로운지**를 단계로 나타냅니다.

| 단계 (위 → 아래)                                  | 예시                                        | 공격자의 고통 |
| ------------------------------------------------- | ------------------------------------------- | ------------- |
| **TTPs** (전술·기법·절차)                         | 피싱 후 자격증명 탈취, 내부 이동 방식       | 매우 큼       |
| **Tools** (도구)                                  | Mimikatz, Cobalt Strike                     | 큼            |
| **Network/Host Artifacts** (네트워크·호스트 흔적) | 특이한 User-Agent, 레지스트리 키, 파일 경로 | 불편함        |
| **Domain Names** (도메인)                         | C2 서버 도메인                              | 약간 번거로움 |
| **IP Addresses** (IP 주소)                        | 공격 서버 IP                                | 쉬움          |
| **Hash Values** (해시값)                          | 악성 파일의 SHA-256                         | 아주 쉬움     |

# 1. hash-value(해시값)

> 데이터를 고정된 길이의 숫자 값으로 변환한 결과물. 데이터를 고유하게 식별하는 데 사용됩니다.

## a. 주요 해싱 알고리즘

| 알고리즘    | 설계 연도         | 출력 크기            | 보안 상태                               |
| ----------- | ----------------- | -------------------- | --------------------------------------- |
| **MD5**     | 1992 (Ron Rivest) | 128비트              | ❌ 안전하지 않음 (해시 충돌 취약)       |
| **SHA-1**   | 1995 (NSA)        | 160비트 (40자리 hex) | ❌ NIST가 2011년 사용 중단, 2013년 금지 |
| **SHA-256** | 2001 (NIST + NSA) | 256비트 (64자리 hex) | ✅ 현재 권장                            |

## b. 보안에서의 활용

- 악성코드 샘플이나 의심 파일을 고유하게 식별하는 데 사용
- 랜섬웨어 분석 보고서 등에서 IoC(침해 지표) 로 활용
- 조회 도구: VirusTotal, MetaDefender Cloud (OPSWAT)

## c. 해시값은 불완전한 IoC 지표이다.

> 상황 가정

보안팀이 악성코드를 발견하고 해시값을 등록해뒀어요.

```
악성코드.exe → MD5: AAAA1111
```

이제 이 해시를 탐지 시스템에 올려두면 **"이 해시 나오면 차단!"** 하겠죠.

> if: 공격자가 악성코드 파일 맨 끝에 아무 의미 없는 글자 하나만 추가한다면

```
악성코드_v2.exe → MD5: BBBB2222  ← 완전히 다른 해시!
```

기능은 **똑같은 악성코드**인데, 해시가 달라졌으니 탐지 시스템은 **"모르는 파일이네, 통과!"** 해버려요.

> 결론

즉, "파일 내용이 같아도 해시가 다르면 탐지 못 한다"는 게 한계가 있다.

## d. 문제

#### Q. Analyse the report associated with the hash "b8ef959a9176aef07fdca8705254a163b50b49a17217a4ff0107487f59d4a35d" [here.](https://assets.tryhackme.com/additional/pyramidofpain/t3-virustotal.pdf) What is the filename of the sample?

- A: Sales_Receipt 5606.xls

![](attachments/IMG-20261125165357062.png)

---

# 2. IP 주소(easy)

> Pyramid of Pain 단계에서 - GREEN(easy)

- IP 주소는 IoC로 활용할 수 있지만, 공격자가 쉽게 바꿀 수 있기 때문에 **Pyramid of Pain에서 하위(쉬운) 단계**에 위치합니다. 즉, 공격자 입장에서 IP 변경은 큰 고통이 아닙니다

## a. ip address

> 네트워크에 연결된 모든 장치(데스크탑, 서버, CCTV 등)를 식별하는 주소. 보안에서는 공격자가 사용하는 IP를 추적하는 데 활용됩니다.

## b. 방어 관점

공격자의 IP를 파악하면 **방화벽에서 해당 IP의 인바운드 요청을 차단**할 수 있습니다.

> but, 숙련된 공격자는 새로운 공인 IP를 사용하는 것만으로 간단히 우회할 수 있습니다.

## c. Fast Flux

> IP 차단을 어렵게 만드는 기술

- 봇넷이 사용하는 DNS 기법으로, 하나의 도메인에 여러 IP 주소를 연결하고 이를 지속적으로 교체하는 방식입니다.

### 문제 풀기 전 알아야 할 것

> 리포트(anyrun.pdf)는 무엇인가?

- 샌드박스 서비스에서 `some_malicious_file.bin`을 격리된 가상 Windows 7 환경에 넣고 실제로 실행한 뒤, 그동안 일어난 일을 자동으로 기록해 정리한 결과물입니다.

- 이 보고서를 통해 IoC 추출, 악성코드 분류 등, 위협 대응 등의 행위를 할 수 있습니다.

> anyrun.pdf에는 어떤 내용이 있을까?

전체 내용에 대해 정리하기보다 핵심 내용에 대해서 간단히 정리하려고 한다.

| 항목            | 설명                                                                                                                                                                                                            |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 파일 정보       | Sodinokibi(REvil) 랜섬웨어, PE32 실행 파일 (GUI) 형식으로 되어 있다.                                                                                                                                            |
| 실행흐름        | 아래 내용 참고                                                                                                                                                                                                  |
| 레지스트리 활동 | `HKLM\SOFTWARE\recfg` 아래에 `pub_key`, `pk_key`, `sk_key`, `0_key`, `rnd_ext`, `stat` 값을 기록                                                                                                                |
| 파일 활동       | (의심 파일 263개) 여러 폴더에 `xxxxx-readme.txt`(랜섬노트)를 뿌립니다. 모든 노트의 MD5가 같아서 동일한 내용의 파일을 복사한 것임을 알 수 있다.                                                                  |
| 네트워크 활동   | IP 하나를 막아도 다른 도메인과 IP로 통신하면 그만이고, 도메인 하나에 IP가 여러 개 붙어 있으면 그중 하나를 막아도 소용없습니다. 방금 배운 대로 **IP 기반 IoC는 공격자가 쉽게 바꿀 수 있어서** 한계가 있다는 사례 |

#### a. 실행 흐름

```
Explorer.EXE
└─ some_malicious_file.bin.exe (PID 2256, 중간 권한)
  └─ some_malicious_file.bin.exe (PID 1632, 높은 권한) ← 자기 자신을 다시 실행해 권한 상승
    └─ cmd.exe (PID 448)
      ├─ vssadmin.exe Delete Shadows /All /Quiet ← 섀도 복사본 삭제
      ├─ bcdedit /set {default} recoveryenabled No ← 복구 기능 비활성화
      └─ bcdedit /set {default} bootstatuspolicy ignoreallfailures
```

> 복구 수단을 먼저 없애는 것이 랜섬웨어의 전형적인 수법입니다.

#### b. 네트워크 흐름

> 문제 풀이할 때 사용되는 정보이므로 좀 더 자세히 풀이하도록 하겠음

![](attachments/IMG-20261125172404049.png)

실행 권한을 뺏는 실행 파일(some_malicious_file.bin.exe)이 4개의 다른 IP에 존재합니다. 만약 방화벽을 통해 특정 IP를 막는다 해도 다른 IP에서 다운받을 수 있으므로 보안적인 한계가 있다.

## d. 문제

#### Q. Read the following [report](https://assets.tryhackme.com/additional/pyramidofpain/task3-anyrun.pdf) to answer this question. What is the **first IP address** the malicious process (**PID 1632**) attempts to communicate with?

- A: 50.87.136.52

#### Q. Read the following [report](https://assets.tryhackme.com/additional/pyramidofpain/task3-anyrun.pdf) to answer this question. What is the **first domain name** the malicious process ((PID 1632) attempts to communicate with?

- A: craftingalegacy.com

---

# 3. Domain Names(simply)

## a. 개요

> IP 주소를 **문자열 텍스트로 매핑**한 것

- `evilcorp.com` → 도메인 + 최상위 도메인(TLD)
- `tryhackme.evilcorp.com` → 서브도메인 + 도메인 + TLD

---

## b. 공격 vs 방어

| 구분   | 내용                                                                     |
| ------ | ------------------------------------------------------------------------ |
| 공격자 | 도메인 **구매 → 등록 → DNS 레코드 수정** 필요 → IP보다 변경이 번거로움   |
| 방어자 | 단, 많은 DNS 제공업체가 느슨한 기준 + API 제공 → 공격자가 쉽게 우회 가능 |

---

## c. 공격 기법 1: Punycode 공격

> Punycode: ASCII로 쓸 수 없는 문자를 Unicode ASCII로 변환하는 방식

- 예시: `adıdas.de` → 실제 Punycode: `http://xn--addas-o4a.de/`
- 사용자가 보기에 **합법적인 도메인처럼** 보이지만 실제론 악성 도메인으로 리다이렉트
- 최신 브라우저(Chrome, Edge, Safari 등)는 대부분 탐지 가능

---

## d. 공격 기법 2: URL 단축 서비스 악용

> 악성 도메인을 짧은 URL로 숨겨 사용자를 속임

- 예) `bit.ly/example+` - 단축 URL 뒤에 `+` 를 붙이면 실제 리다이렉트 주소 확인 가능

---

## e. 탐지 방법

- Proxy 로그 / 웹 서버 로그 분석
- Any.run 샌드박스 → Networking 탭 활용

| 탭            | 내용                                                       |
| ------------- | ---------------------------------------------------------- |
| HTTP Requests | 웹 서버에서 가져오는 리소스 확인 (드로퍼, 콜백 등)         |
| Connections   | 프로세스가 외부 호스트와 통신하는 내용 (C2 트래픽, FTP 등) |
| DNS Requests  | 악성코드가 보내는 DNS 요청 (인터넷 연결 확인, 콜 홈 등)    |

> ⚠️ Any.run 보고서의 IP/URL은 악성코드 행동 결과이므로 직접 접속 절대 금지

## f. 문제

#### Q. Go to [this report on app.any.run](https://app.any.run/tasks/a66178de-7596-4a05-945d-704dbf6b3b90) and provide the first **suspicious** domain request you are seeing, you will be using this report to answer the remaining questions of this task.

- A: craftingalegacy.com

![611](attachments/IMG-20261126122922971.png)

앞서 anyruns에 탐지된 사이트들은 모두 악성 url/dns. 따라서 제일 첫번재 Domain인 craftingalegacy.com이 답이 된다.

#### Q. What term refers to an address used to access websites?

- A: Domain Name

#### Q. What type of attack uses Unicode characters in the domain name to imitate the a known domain?

- A: Punycode attack

#### Q. Provide the redirected website for the shortened URL using a preview: https://tinyurl.com/bw7t8p4u

- A: `https://tryhackme.com/`

문제에서 가리킨 사이트를 접속해보면 https://tryhackme.com/ 가 나온다.

# 4. Host Artifacts(suspicious, yellow)

## a. Host Artifacts란?

> 공격자가 시스템에 남기는 **흔적 또는 관찰 가능한 증거들**

## b. 🟡 Yellow Zone의 의미

- 이 단계에서 탐지당하면 공격자는 **짜증 + 좌절감**을 느낌
- 공격자는 처음으로 돌아가 **공격 도구와 방법론을 바꿔야** 함
- **시간 소모 + 추가 리소스** 필요 → 공격자에게 실질적인 고통

## c. Host Artifacts의 종류

| 유형                                | 예시                                        |
| ----------------------------------- | ------------------------------------------- |
| **레지스트리 값**                   | 악성코드가 남긴 레지스트리 항목             |
| **의심스러운 프로세스 실행**        | Word에서 비정상적인 자식 프로세스 실행      |
| **공격 패턴 / IOC**                 | 침해 지표 (Indicators of Compromise)        |
| **악성 애플리케이션이 드롭한 파일** | 악성코드 실행 후 생성된 파일                |
| **이벤트 로그**                     | 악성 앱 실행 후 연이어 발생하는 의심 이벤트 |

## d. 대표 사례

> 1. Word에서의 의심스러운 프로세스 실행

- 정상적인 Word는 `cmd.exe`, `powershell.exe` 같은 프로세스를 실행하지 않음
- 이런 패턴이 보이면 악성 매크로 등의 공격 의심

> 2. 악성 앱 실행 후 연속 의심 이벤트

- 악성 애플리케이션 오픈 → 연쇄적으로 비정상 이벤트 발생
- 이벤트 로그로 추적 가능

> 3. 악성 행위자가 수정/드롭한 파일

- 공격자가 시스템에 심어놓거나 변조한 파일들
- 파일 경로, 이름, 해시 등이 IOC가 됨

## e. 문제

#### Q. A security vendor has analysed the malicious sample for us. Review the report [here](https://assets.tryhackme.com/additional/pyramidofpain/task5-report.pdf) to answer the following questions.

- A: No Answer

#### Q. A process named regidle.exe makes a POST request to an IP address based in the United States (US) on port 8080. What is the IP address?

> regidle.exe라는 프로세스가 미국(US)에 위치한 IP 주소의 8080번 포트로 POST 요청을 보냅니다. 해당 IP 주소는 무엇입니까?

- A: 96.126.101.6

![](attachments/IMG-20261126124903578.png)

#### Q. The actor drops a malicious executable (EXE). What is the name of this executable?

> 공격자는 악성 실행 파일(EXE)을 유포합니다. 이 실행 파일의 이름은 무엇입니까?

- A: g_jugk.exe

![](attachments/IMG-20261126124712692.png)

#### Q. Look at this [report](https://assets.tryhackme.com/additional/pyramidofpain/vtotal2.png) by VirusTotal. How many vendors determine this host to be malicious?

> VirusTotal의 이 보고서를 보세요. 이 호스트를 악성이라고 판단한 업체가 몇 곳이나 되나요?

- A: 9

![](attachments/IMG-20261126124802315.png)

---

# 5. Network Artifacts(suspicious, yellow)

## a. 개요

> 네트워크 상에서 공격자가 남기는 **관찰 가능한 흔적들**

## b. 주요 Network Artifact 유형

| 유형                  | 설명                                                             |
| --------------------- | ---------------------------------------------------------------- |
| **User-Agent 문자열** | HTTP 요청 헤더에 포함, 환경에서 처음 보이거나 이상한 값이면 의심 |
| **C2 정보**           | 악성코드가 공격자 서버와 통신하는 주소/패턴                      |
| **URI 패턴**          | HTTP POST 요청에서 반복되는 비정상적인 경로 패턴                 |

## c. 탐지 도구

| 도구                   | 용도                                 |
| ---------------------- | ------------------------------------ |
| **Wireshark / TShark** | PCAP 파일(네트워크 패킷 덤프)을 분석 |
| **Snort (IDS)**        | 침입 탐지 시스템 알람으로 탐지       |

## d. TShark 실전 명령어

bash

```bash
tshark --Y http.request -T fields -e http.host -e http.user_agent -r analysis_file.pcap
```

- HTTP 요청만 필터링
- 호스트명 + User-Agent 추출
- PCAP 파일에서 악성 User-Agent 패턴 탐색

## e. 실제 사례 — Emotet 트로이목마

- Emotet은 **커스텀 User-Agent 문자열**을 사용하는 것으로 유명
- 이 문자열을 탐지하면 → **차단 규칙 적용 가능**
- 공격자 입장에서 추가 장애물이 생겨 더 번거로워짐

## f. 문제

#### Q. Which network indicator helped us identify the malware type (Emotet)?

- A: User-agent

#### Q. How many POST requests are in the screenshot from the PCAP file?

- A: 6

![](attachments/IMG-20261126125543515.png)

---

# 6. tools(challenging,orange)

## a. 개요

> 방어자가 Tools 단계까지 탐지하면 공격자는 사실상 게임 오버에 가까움

- 공격자의 선택지:
  - 새로운 도구를 **돈 들여 직접 개발**
  - 같은 기능의 **대체 도구 탐색**
  - 새 도구 사용법을 위한 **재훈련**
- 모두 **시간 + 비용 + 노력** 소모 → 공격자에게 가장 큰 고통 중 하나

## b. 방어자의 무기

> 1. 탐지 규칙 기반

| 도구                      | 설명                         |
| ------------------------- | ---------------------------- |
| **안티바이러스 시그니처** | 알려진 악성 패턴 탐지        |
| **YARA 룰**               | 악성코드 패턴 매칭 규칙      |
| **Detection Rules**       | 다양한 위협에 대한 탐지 규칙 |

> 2. 주요 리소스 플랫폼

| 플랫폼            | 용도                                             |
| ----------------- | ------------------------------------------------ |
| **MalwareBazaar** | 악성코드 샘플 + 악성 피드 + YARA 결과 제공       |
| **Malshare**      | 악성코드 샘플 공유                               |
| **SOC Prime TDM** | 보안 전문가들이 공유하는 탐지 룰 (최신 CVE 포함) |

## c. Fuzzy Hashing (유사도 분석)

> 파일 간 **미세한 차이가 있어도 유사도 비교** 가능

- 대표 도구: SSDeep (풀네임: context triggered piecewise hashes)
- 활용: 악성코드 변종 탐지, VirusTotal에서도 SSDeep 해시 제공

```
# SSDeep 비교 예시
원본 악성코드  →  ssdeep 해시 A
변형 악성코드  →  ssdeep 해시 B
→ A와 B의 유사도 % 계산 가능
```

## d. 문제

#### Q. Provide the method used to determine similarity between the files 

> 파일 간의 유사성을 판단하는 데 사용된 방법을 제시하십시오. 

- A: Fuzzy Hashing

#### Q. Provide the alternative name for fuzzy hashes without the abbreviation

> 약어를 생략한 퍼지 해시의 다른 명칭을 제시하십시오. 

- A: context triggered piecewise hashes

---

# 7. TTPs

## a. 개요

> TTPs를 탐지 시 공격자에게 사실상 반격 기회를 주지 않음, 가장 탐지하기 어렵지만, 탐지 성공 시 가장 큰 타격

| 약어           | 의미                                         |
| -------------- | -------------------------------------------- |
| **T**actics    | 공격자의 **전술** (목표 달성을 위한 큰 그림) |
| **T**echniques | 전술을 실행하는 **기술/방법**                |
| **P**rocedures | 기술을 실행하는 **구체적 절차**              |

## b. MITRE ATT&CK Matrix

> 공격자가 목표를 달성하기 위해 사용하는 전술과 기술을 체계적으로 정리한 표(Matrix)야.

```(세로축)
(가로축) 정찰 → 초기 침투 → 실행 → 지속성 확보 → 권한 상승 → 횡적 이동 → 데이터 유출
		↓       ↓        ↓        ↓        ↓        ↓            ↓

				각 단계마다 수십 가지 구체적 기술들이 나열됨
```

- 가로축 (Tactics) → 공격의 단계별 목표
- 세로축 (Techniques) → 각 목표를 달성하는 구체적 방법

## c. 실제 사례: Pass-the-Hash 공격

> Windows Event Log 모니터링\*\*으로 탐지

- 탐지 즉시:
  - 침해된 호스트 **빠르게 식별**
  - 네트워크 내 **횡적 이동(Lateral Movement) 차단**

## d. 문제

#### Q. Navigate to ATT&CK Matrix webpage. How many techniques fall under the Exfiltration category?

> ATT&CK 매트릭스 웹페이지로 이동하세요. ‘정보 유출(Exfiltration)’ 범주에 속하는 기법은 몇 개나 되나요?

- A: 9

![470](attachments/IMG-20261126132407306.png)

해당 사이트에서는 10이라고 나오는데 답은 9이다. (아마 최신화된 듯하다)

#### Q. Chimera is a China-based hacking group that has been active since 2018. What is the name of the commercial, remote access tool they use for C2 beacons and data exfiltration?

> 키메라(Chimera)는 2018년부터 활동해 온 중국 기반 해킹 집단입니다. 이 집단이 C2 비콘 및 데이터 유출에 사용하는 상용 원격 접속 도구의 이름은 무엇입니까?

- A: Cobalt Strike

Chimera 그룹은 Cobalt Strike 비콘\*\*을 메모리에 로드해서 원격 접속과 C2(Command & Control) 용도로 사용했어.

실제로 Cobalt Strike C2 비콘을 **데이터 유출(Exfiltration)**에도 활용한 것이 확인됐고, Cobalt Strike를 주요 원격 접속 트로이목마(RAT)로 사용하면서 Google Update로 위장하기도 했어.

---

# 8. practical

![544](attachments/IMG-20261126133933053.png)

| 항목                                                                                                | 단계             | 이유                                                                     |
| --------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------ |
| The attacker has utilised these to accomplish their objective.                                      | **Tools**        | 공격자가 목표를 달성하려고 "사용하는 것"은 도구야.                       |
| The attackers plans and objectives.                                                                 | **TTP**          | 계획과 목표는 전술(Tactics) 그 자체야.                                   |
| These signatures can be used to attribute payloads and artefacts to an actor.                       | **Hash values**  | 페이로드와 파일을 식별하고 특정 공격자에게 귀속시키는 시그니처는 해시야. |
| An attacker has purchased this and used it in a typo-squatting campaign.                            | **Domain Names** | 도메인을 구매해서 오타 도메인으로 속이는 공격이야.                       |
| These addresses can be used to identify the infrastructure an attacker is using for their campaign. | **IP addresses** | 공격 인프라를 식별하는 주소는 IP야.                                      |
| These artefacts can present themselves as C2 traffic for example.                                   | **Network**      | C2 트래픽, User-Agent, URI 패턴은 네트워크 아티팩트야.                   |
