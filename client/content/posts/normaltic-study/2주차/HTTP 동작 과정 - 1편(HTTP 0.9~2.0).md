---
slug: http-working-1
title: HTTP 동작 과정 - 1편(HTTP 0.9 ~ 2.0)
description: HTTP 0.9 ~ 2.0 변천사
date: 2026-12-20
tags:
  - HTTP
cover: HTTP 0.9 ~ 2.0
---

> 들어가기에 앞서

[브라우저 동작과정 1편](https://f2rn.github.io/posts/browser-working-1/)에서는 URL 파싱과 DNS 조회를, [2편](https://f2rn.github.io/posts/browser-working-2/)에서는 TCP와 TLS로 서버와 연결을 맺는 과정을 정리했습니다. [3편](https://f2rn.github.io/posts/browser-working-3/)에서는 그 연결 위에서 오가는 HTTP의 정의와 특징, 상태 코드, 메시지 구조, 메서드를 살펴봤습니다.

이 글에서는 HTTP가 0.9부터 2까지 어떤 문제를 만났고, 어떻게 해결하며 발전해 왔는지 정리합니다. 버전마다 기능을 외우기보다 "이전 버전의 어떤 불편함이 다음 버전을 만들었는가"를 따라가며 읽으면 이해하기 쉽습니다.

글이 길다보니 간단하게 정리하자면 HTTP는 크게 두 가지 문제를 해결하려고 했습니다.

1. 클라이언트와 서버에 연결되는 커넥션을 줄이고 싶다.
2. 커넥션 연결의 횟수(TCP 3-HandShake)을 줄이고 싶다.

이 두 가지 관점을 파악하고 글을 읽어보시면 좋을 것 같습니다. 시작!!

---

# 1. HTTP 0.9

HTTP의 시작은 1989년 팀 버너 리(Tim Berners-LEE)에 의해 제안된 인터넷의 하이퍼 텍스트 시스템이다. 초기 버전인 HTTP/0.9는 매우 단순한 프로토콜이었다.

> 특징

- TCP/IP 링크 위에서 동작하는 ASCII 프로토콜
- GET 메서드만 지원
- HTTP 헤더 X, 상태 코드 X
- 응답도 HTML 파일 자체만 보내줌
- 서버와 클라이언트 간의 연결은 모든 요청 후에 닫힘(closed)

> 예시

- `요청`

```
GET /mypage.html
```

- `응답`

```
<HTML>
	A very simple HTML page
</HTML>
```

> 한계

웹 브라우저가 빠르게 진화하며 단순히 하이퍼텍스트 문서 뿐만 아니라 멀티미디어 데이터나 메타데이터 등 다양하고 상세한 컨텐츠가 필요해짐으로써 기존의 `HTTP 0.9`로는 다양한 요구사항을 만족시켜줄 수 없었다.

---

# 2. HTTP 1.0

이런 `HTTP 0.9`의 한계를 보완하기 위해 HTTP-WG는 HTTP/1.0 구현의 일반적인 사용을 문서화한 RFC 1945를 발표하게 된다. 추가된 핵심 내용은 다음과 같다.

- `상태 코드(status code)`: 요청에 대한 성공과 실패 여부를 알 수 있다.
- `Content-Type` : HTML 파일 형식 외에 다른 문서들을 전송하는 기능이 추가되었다.
- `Connection` : `connection` 하나당 1 Request & 1 Response 처리 가능

> 요청

```
GET /mypage.html HTTP/1.0
User-Agent: NCSA_Mosaic/2.0 (Windows 3.1)
Accept: */*
```

> 응답

```
200 OK
Date: Tue, 14 ...
Server: Apache 0.84
Content-Type: text/html
Content-Length: 143424
Expires: Thu, 01 ...
Last-Modified: Wed, 1 ...

<HTML>
 A page with an image
 <Img src="/myimage.gif">
<HTML>
```

## HTTP 1.0 (단기 커넥션)

앞서 보았듯 HTTP 1.0은 커넥션 하나당 요청 하나, 응답 하나만 처리하고 연결을 끊습니다. 이를 비연결성(단기 커넥션)이라 합니다.

커넥션 여러 개를 병렬적으로 만들어서 자원을 빠르게 요청할 수는 있지만 이 커넥션을 오래 유지할 경우 서버에 부담이 크게 가게 된다. 이러한 문제점을 보완하기 위해 HTTP 1.0은 단기 커넥션 기능을 활용해 응답이 끝난 커넥션을 빨리 정리하여 서버 자원을 보호했다.

![436](attachments/IMG-20261220131729860.png)

> 한계

이 HTTP 1.0의 경우 (1) 여러 개의 자원을 빠르게 받기 위해 여러 커넥션을 연결해야만 하고, 커넥션을 생성하기 위해 (2) TCP 3-HandShake 방식이 계속해서 발생한다. 이러한 한계점을 해결하기 위해 HTTP 1.1이 바로 출시되었다.

---

# 3. HTTP 1.1

앞서 이야기 했던 HTTP 1.1은 HTTP 1.0의 여러가지 문제점들을 개선했다.

> 특징

- `Host 헤더`: 동일 IP 주소에 다른 도메인을 호스트하는 기능

- `지속 연결(Persistent connection)`: 지정한 timeout 동안 연속적인 요청 사이에 커넥션을 닫지 않음. 기존 연결에 대해서 handshake를 생략 가능 (단기 커넥션 보완)

- `파이프 라이닝(pipelining)`: 이전 요청에 대한 응답이 완전히 전송되기 전에 다음 전송을 가능하게 하여, 여러 요청을 연속적으로 보내 그 순서에 맞춰 응답을 받는 방식으로 지연 시간을 줄이는 방식

위의 특징들을 하나씩 좀 더 자세하게 살펴보도록 하자

## HTTP 1.1 (Host 헤더)

기존 http 1.0에서는 host 헤더가 존재하지 않았습니다.

```
GET /index.html HTTP 1.0
```

즉 하나의 IP에서는 하나의 사이트만 운영이 가능했습니다. 하지만 HTTP 1.1에서는 HTTP 헤더에 HOST속성을 추가하여 하나의 IP에 여러 사이트 운영이 가능합니다.

```
GET /index.html HTTP 1.1
Host: www.example.com
```

HTTP 1.1에서는 Host 헤더 덕분에 가상 호스팅이 가능하다.

## HTTP 1.1 (Persistent Connection)

HTTP/1.0에서는 여러 자원을 빠르게 받으려면 커넥션을 여러 개 만들어야 했고, 그때마다 (2)TCP 3-way handshake가 일어나 성능이 떨어졌습니다. HTTP/1.1은 지속 연결(Persistent Connection)을 도입해서 한 번 맺은 연결을 재사용하게 했고, 이 문제를 해결했습니다.

![475](attachments/IMG-20261220134254699.png)

> keep-alive 속성

HTTP 헤더에 `Connection: keep-alive` 같은 Keep-Alive 관련 속성이 있으면, 해당 연결에서 지속 연결이 사용되고 있음을 알 수 있다.

1. `Request` 헤더

```
GET /index.html HTTP/1.1
Host: www.example.com
Connection: keep-alive
```

Request Header에서 `Connection: keep-alive` 설정이 되어있다면 지속 연결을 해달라는 의미입니다.
HTTP 1.1에서는 기본값이 `Connection: keep-alive`라 굳이 설정 안해도 됩니다.
연결을 끊고 싶을 때만 `Connection: close` 속성을 추가해서 보냅니다.

2. `Response` 헤더

```
HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: 1234
Connection: keep-alive
Keep-Alive: timeout=5, max=100
```

- `Connection: keep-alive`는 서버 연결 유지에 동의했다는 뜻입니다.
- `Keep-Alive` 는 연결 유지 조건입니다.
  - `timeout=5`는 요청이 없으면 5초 뒤에 연결을 닫는다는 뜻입니다.
  - `max=100`은 이 연결로 최대 100개의 요청을 처리한다는 뜻입니다.

- `Content-Length`: 응답 본문 크기를 의미합니다. 이 속성을 통해 언제 연결이 끝나는 지 알 수 있으므로 중요하다.

- 응답헤더에 `Connection: close` 이 온다면 지속적 연결이 이제 끊겼다는 것을 의미한다.

> 한계

지속 연결 덕분에 하나의 커넥션에서 여러 자원을 받을 수 있게 되었습니다. 하지만 지속 연결에도 한계가 있습니다. 요청을 보내고 응답이 올 때까지 기다린 뒤에야 다음 요청을 보낼 수 있어서, 요청 수만큼 (1) RTT 대기가 누적이 되었고 요청과 응답이 한 번에 하나씩 순서대로(직렬로) 처리되므로, (2) 한 연결에서 여러 응답을 동시에 받을 수 없습니다.

![236](attachments/IMG-20261220160048342.png)

## HTTP 1.1 (Pipelining)

HTTP 1.1에서는 (1) 문제점을 개선하기 위해서 파이프라인 기능을 제안했습니다.

![](attachments/IMG-20261220160506107.png)

위 그림은 HTTP 1.1 의 파이프라이닝의 동작 과정을 간단한 그림으로 나타낸 것이다.

client는 요청에 대한 응답을 기다리지 않고 여러 요청을 한번에 하게 됩니다. 그러면 서버는 그 요청 순서에 맞게 차례대로 응답을 보냅니다. 이를 통해 요청마다 응답을 기다리던 RTT 대기 시간이 줄어, 여러 자원을 받는 전체 시간이 단축됩니다.

![267](attachments/IMG-20261220160934576.png)

> 한계 (HOLB: Head Of Line Blocking)

파이프라이닝에서 첫 번째 요청의 응답이 늦어지면, 응답은 요청 순서대로만 보내야 하므로 그 뒤의 응답도 준비가 끝났더라도 함께 대기합니다. 이를 HOL(Head-of-Line) 블로킹이라고 하며, 결과적으로 전체 소요 시간이 길어지는 비효율이 생깁니다. 이런 경우에는 연결을 하나 더 만들어 병렬로 처리하는 편이 낫습니다. 이 때문에 파이프라이닝은 안정적으로 쓰기 어려운 기능으로 평가되어, 주요 브라우저가 지원하지 않게 되었습니다.

![282](attachments/IMG-20261220161253913.png)

## HTTP 1.1 한계

HTTP/1.1에서는 요청과 응답의 순서를 보장해야 하므로, 응답을 (1)병렬로 받으려면 반드시 새로운 커넥션이 필요합니다. 또한 자원을 받기 위해 요청을 많이 보내면 요청마다 (2)헤더가 반복 전송되어 그 부담도 무시할 수 없습니다. 특히 쿠키가 긴 경우 요청 헤더와 응답 헤더의 크기가 커져 전송량이 크게 늘어납니다.

---

# 4. HTTP 2.0

HTTP/2는 HTTP/1.1의 성능 문제를 개선한 프로토콜입니다. 핵심 기능은 `멀티플렉싱`입니다.

HTTP/1.1에서는 하나의 커넥션에서 응답이 직렬로 도착해 앞 응답이 느리면 뒤 응답이 모두 대기하는 HOL(Head-of-Line) 블로킹이 생겼습니다. HTTP/2는 하나의 커넥션에서 여러 요청에 대한 응답을 병렬로 받을 수 있게 해서 이 문제를 해결했습니다.

> HTTP 1.1 vs HTTP 2.0 이미지 렌더링 성능 차이 비교

![http-2.0](https://blog.kakaocdn.net/dna/INLpO/btrRtx0atsO/AAAAAAAAAAAAAAAAAAAAACtBkgEfu9VgmoSnAyABagpdVPUT04rknCXtQY-tL0DF/img.gif?credential=yqXZFxpELC7KVnFOS48ylbz2pIh7yKj8&expires=1798729199&allow_ip=&allow_referer=&signature=AFVF6Q3%2BCbnCVcUS4Cer%2BkJ7RME%3D)

## 멀티 플렉싱(Multiplexing)

하나의 커넥션에서 여러 응답을 병렬적으로 처리하는 기술이라고 생각하지면 좋을 거 같습니다.

![](attachments/IMG-20261220162707331.png)

HTTP 2.0에서는 하나의 커넥션에서 여러 요청과 응답들을 Stream 단위로 나눠서 (1)병렬적으로 전송합니다.

- `Stream` 내부에는 요청 메세지와 응답메세지가 들어있습니다.
- 메세지는 `Frame`이라는 작은 조각 단위로 나뉘어 전송합니다. 프레임 종류에는 `HEADERS`와 `DATA` 등이 있습니다.

> stream 구현 방식

이해하기 쉽게 그림으로 다음과 같이 그렸지만 실제로는 각 프레임에는 스트림 번호(ID)가 붙어 있습니다. 서로 다른 스트림의 프레임은 번호와 상관없이 섞어서 전송하고, 수신 측이 스트림 번호를 보고 같은 스트림의 프레임끼리 모아서 원래 메시지로 조립합니다.

![](attachments/IMG-20261220164212626.png)

## HTTP 2.0 (헤더 용량 최소화)

HTTP/1.1에서는 HTTP 헤더가 텍스트 형식으로 전송되었고, 헤더는 압축되지 않았습니다. 그래서 요청마다 같은 헤더(쿠키 등)가 반복 전송되어 헤더가 크면 부담이 컸습니다. 또 헤더의 각 줄과 헤더/본문 경계를 개행 문자(CRLF)로 구분해서 해석이 모호해질 수 있었고, 이를 악용한 취약점이 생겼습니다.

HTTP/2는 이 문제들을 두 가지 방식으로 해결했습니다.

- `헤더 압축(HPACK)`
  - 헤더의 크기를 줄여 전송 부담을 해결합니다.

- `이진 프레임(binary frame)`
  - HEADERS와 DATA를 모두 이진 프레임으로 인코딩하고, 프레임 앞부분의 길이와 종류 필드로 경계를 구분합니다. 개행 문자로 경계를 찾지 않아 해석이 명확해져 성능이 개선되고, 구분자를 악용한 공격을 줄입니다.

![](attachments/IMG-20261220164814411.png)

## HTTP 2.0 한계

HTTP/2는 스트림을 활용해 요청과 응답의 순서에 구애받지 않고 여러 요청을 병렬로 응답할 수 있게 했습니다. 또한 헤더를 압축(HPACK)해서 헤더의 용량을 줄여 성능을 최적화했습니다.

하지만 이 모든 동작은 TCP 위에서 이루어집니다. TCP는 신뢰성을 보장하려고 오류 제어(재전송)와 순서 보장을 하는데, 패킷 유실이나 지연이 생기면 이 때문에 모든 스트림이 함께 대기하게 됩니다(TCP 수준의 HOL 블로킹).

HTTP/3는 이 문제를 해결하려고 TCP 대신 UDP 위에서 동작하는 QUIC 프로토콜을 사용합니다. 구체적인 해결 방식은 HTTP/3에서 자세히 알아보도록 하자.

---

# 5. 참고자료

https://inpa.tistory.com/entry/WEB-%F0%9F%8C%90-HTTP-09-HTTP-30-%EA%B9%8C%EC%A7%80-%EC%95%8C%EC%95%84%EB%B3%B4%EB%8A%94-%ED%86%B5%EC%8B%A0-%EA%B8%B0%EC%88%A0

https://inpa.tistory.com/entry/WEB-%F0%9F%8C%90-HTTP-20-%ED%86%B5%EC%8B%A0-%EA%B8%B0%EC%88%A0-%EC%9D%B4%EC%A0%9C%EB%8A%94-%ED%99%95%EC%8B%A4%ED%9E%88-%EC%9D%B4%ED%95%B4%ED%95%98%EC%9E%90

https://velog.io/@hustle-dev/HTTP-%EC%99%84%EB%B2%BD-%EA%B0%80%EC%9D%B4%EB%93%9C-3%EC%A3%BC%EC%B0%A8

https://developer.mozilla.org/ko/docs/Web/HTTP/Reference/Headers/Keep-Alive

https://wikidocs.net/223828
