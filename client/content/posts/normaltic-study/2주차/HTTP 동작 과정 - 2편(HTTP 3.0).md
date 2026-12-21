---
slug: http-working-2
title: HTTP 동작 과정 - 2편(HTTP 3.0)
description: HTTP 3.0 동작 과정
date: 2026-12-21
tags:
  - HTTP
  - QUIC
cover: HTTP 3.0
---

> 들어가기 전에

앞선 [HTTP 동작 과정 - 1편](https://f2rn.github.io/posts/http-working-1/)에서 HTTP/0.9부터 HTTP/2까지의 변천사를 알아보았다. HTTP/2는 하나의 TCP 연결 안에서 멀티플렉싱과 헤더 압축으로 성능을 최적화했지만, 그 바탕인 TCP 자체의 한계까지 개선하지는 못했다.

HTTP/3는 더 빠른 통신을 위해 TCP 대신 UDP 위에서 동작하는 QUIC 프로토콜을 사용한다. QUIC은 UDP에 없는 신뢰성(재전송, 순서 보장)과 보안(TLS 1.3 내장)을 직접 제공한다. 이 글에서는 HTTP/3와 QUIC이 무엇이고 어떻게 TCP의 한계를 해결하는지 자세히 정리해 보려 한다.

---

# 1. HTTP 3.0

HTTP/3는 HTTP/2의 장점(멀티플렉싱, 헤더 압축 등)을 유지하면서 TCP의 한계를 QUIC로 다음과 같은 내용을 보완하였다.

- 0-RTT 재접속 시 핸드쉐이크를 줄인다.
- 독립적 손실 복구 (패킷 유실시 해당 스트림만 대기하게 함)
- IP가 바뀌어도 연결 유지

![http-3.0](https://blog.kakaocdn.net/dna/2sOW4/btrRlsy0Fi0/AAAAAAAAAAAAAAAAAAAAANUJSBN5vVleGcHsvoTV95ExMkyJClCKGU7YacfobhSL/img.gif?credential=yqXZFxpELC7KVnFOS48ylbz2pIh7yKj8&expires=1798729199&allow_ip=&allow_referer=&signature=fBjvwQeG%2F3xYZ%2BV9yjvLQPiwNtA%3D)

---

# 2. QUIC 프로토콜

UDP 위에서 동작하는 전송 프로토콜로, TCP와 TLS가 하던 일을 하나로 합친 것입니다. HTTP/3가 이 위에서 동작합니다. (RFC 9000)

![](attachments/IMG-20261220185553707.png)

왜냐하면 QUIC은 TCP + TSL 의 기능을 모두 구현한 프로토콜이기 때문이다. TCP의 프로토콜의 무결성 보장 알고리즘과 SSL이 이식됨으로써 높은 성능과 동시에 신뢰성을 충족시켰다고 보면 된다. 그래서 계층 위치도 약간 비스듬하게 걸쳐 있게 표현된 것이다. 

쉽게 말하자면, Application 계층의 HTTP/3은 QUIC를 동작시키기 위해 있는 것이라고 보면 되고, 위에서 배웠다시피 QUIC는 UDP 기반으로 만들어졌기에 Transport 계층의 UDP 위에서 동작한다고 보면된다.

위 글만 봐서는 내용이 이해가 되지 않으니 위 그림의 계층 구조로 QUIC는 어떻게 데이터그램이 구성되는지 좀 더 자세히 알아보도록 하자.

---

# 3. QUIC 데이터그램 구조

QUIC 데이터그램 구조를 보고 좀 더 QUIC 동작과정을 좀 더 자세히 이해하도록 해보자.

![](attachments/IMG-20261221113400130.png)

QUIC은 TCP가 하던 일(연결, 순서 보장, 재전송)을 UDP 위에서 직접 하는 프로토콜입니다.

그 중 Stream ID와 Offset, Connection ID, QUIC Packet(Packet Number)은 QUIC의 핵심 기능을 가능하게 하는 요소입니다. Stream ID와 Offset은 스트림별로 데이터의 순서를 보장하고, Connection ID는 네트워크가 바뀌어도 연결을 유지하게 합니다. Packet Number는 패킷 손실을 감지하게 해서, 유실된 패킷 안의 Frame만 골라 다시 보낼 수 있게 합니다.

아래 내용을 통해 좀 더 자세히 설명해보도록 하자.

---

# 4. QUIC는 어떻게 순서를 보장하는가?

![](attachments/IMG-20261221121024482.png)

QUIC에서는 스트림 단위의 요청을 Frame 단위로 나누고, 여러 스트림의 Frame을 하나의 연결로 섞어서 전송합니다. 이 Frame들은 네트워크에서 순서가 바뀌어 도착할 수 있지만, 수신 측은 각 Frame에 담긴 Stream ID로 어느 요청의 데이터인지 분류하고 Offset으로 순서를 맞춰 원래 데이터를 재조립합니다.

---

# 5. QUIC는 어떻게 오류에 대처하는가?

기존 TCP는 중간의 패킷 하나가 유실되면, 그 뒤에 이미 도착한 데이터가 멀쩡해도 유실된 부분이 재전송되어 도착할 때까지 응용에 전달하지 못하고 기다립니다. 이를 TCP의 HOLB 문제라고 합니다. 그렇다면 QUIC는 어떻게 오류에 대처하는지 한번 알아보도록 하자.

아래 그림처럼 만약에 전송한 frame 중 하나가 유실되었다고 가정한다면

![](attachments/스크린샷%202026-12-21%20오후%2012.41.13.png)

받는 쪽은 ACK 프레임이 담긴 패킷을 보내는 쪽에 전송합니다. ACK 프레임에는 받은 패킷 번호의 범위만 담겨 있어서, 그림에서 처럼 서 22번 패킷에 어떤 Frame(Stream 2, offset 1000)이 담겨 있었는지 확인하고, 그 Frame만 새 패킷에 담아 다시 보냅니다.

![](attachments/스크린샷%202026-12-21%20오후%201.07.50.png)

TCP와 달리 QUIC는 위 그림처럼 요청마다 스트림을 따로 관리하기 때문에 패킷이 유실되면 보내는 쪽이 ACK에서 빠진 패킷 번호를 보고, 그 패킷에 담겼던 Frame만 새 패킷에 담아 다시 보냅니다. 받는 쪽에서도 유실된 Frame이 속한 스트림만 기다리고, 다른 스트림의 데이터는 기다리지 않고 바로 처리합니다. 즉 QUIC에서는 유실된 데이터만 다시 받으면 되고, 나머지 데이터는 지연 없이 전달됩니다.

---

# 6. QUIC의 재접속(Connection Migration)

TCP는 연결을 구분하기 위해 클라이언트 IP, PORT, 서버 IP, PORT 네 가지가 필요합니다. 이 중 하나라도 달라지면 같은 연결로 인식하지 못해 재접속 시 TCP 3-way handshake와 TLS 핸드쉐이크를 처음부터 다시 해야 합니다.

반면 QUIC는 IP와 포트가 아니라 Connection ID로 연결을 식별합니다. 네트워크가 바뀌어 클라이언트 IP가 달라져도, 같은 Connection ID를 가진 패킷이 도착하면 서버는 같은 연결의 것으로 인식합니다.

이를 Connection Migration이라고 합니다.

![](attachments/스크린샷%202026-12-21%20오후%201.25.17.png)

하지만 이런 이런 똑같은 Connection ID만 사용한다면 해커가 네트워크를 통해 사용자를 추적하여 보안 문제 또한 일어날 수 있다. 그래서 QUIC는 새 네트워크가 사용될 때마다 Connection ID를 변경하는 것이 좋아보인다.

---

# 7. QUIC handshake

지금까지 QUIC이 TCP를 대신해 UDP 위에서 순서 제어와 유실 복구, 연결 유지를 어떻게 처리하는지 살펴보았습니다. 마지막으로 TCP의 3-way handshake처럼 연결을 시작하는 QUIC의 핸드셰이크 과정을 알아보며 글을 마무리하겠습니다.

QUIC HandShake를 이해하기 위해서는 TCP와 TLS 3-way HandShake를 이해하면 좀 더 쉽게 이해할 수 있다.

> TCP + TLS 1.2

![](attachments/스크린샷%202026-12-21%20오후%202.27.22.png)

위 그림처럼 3-RTT로 구성되어 있습니다.

- 1-RTT: TCP 3-way Handshake 과정입니다.
- 2-RTT: 서로가 가지고 있는 난수, 알고리즘 등을 공유하고 사용할 알고리즘을 협상하는 단계입니다.
- 3-RTT: Change Cipher Spec 과정을 통해 알고리즘을 확정하는 단계입니다.

> TCP + TLS 1.3

![](attachments/스크린샷%202026-12-21%20오후%202.50.07.png)

TLS 1.3은 키 교환을 (EC)DHE로 한정하고, 클라이언트가 첫 메시지(ClientHello)에 DH 공개값(`key_share`)을 미리 담아 보냅니다. 서버도 ServerHello에서 자신의 공개값을 돌려주므로, 별도의 ServerKeyExchange와 ClientKeyExchange 없이 첫 왕복만으로 양쪽이 같은 키를 계산할 수 있습니다. 그 결과 TLS 핸드셰이크가 2 RTT에서 1 RTT로 줄었고, TCP 연결 설정(1 RTT)을 합친 전체로는 3 RTT에서 2 RTT가 되었습니다.

또한 첫 응답 직후부터 키를 쓸 수 있어서, 이후 메시지를 처음부터 암호화해서 보내게 되었고, 암호화 시작을 알리던 Change Cipher Spec 메시지도 더는 필요하지 않게 되었습니다.

> QUIC + TLS 1.3

![](attachments/스크린샷%202026-12-21%20오후%203.05.26.png)

QUIC + TLS 1.3 연결은 기존 TCP 3-way handshake 과정이 아예 없어집니다. 뿐만 아니라 QUIC-TLS 프로토콜을 활용해 연결과 암호화를 위한 공개값(키) 교환을 함께 설정합니다. 이를 통해 QUIC 시작 단계에서 왕복 1회(1-RTT)로 줄일 수 있습니다.

뿐만 아니라 앞서 이야기 했듯 TCP 3-HandShake 과정이 없고 Connection ID를 통해 네트워크 연결을 기억하고 있기 때문에 재접속시에도 해당 HandShake 과정이 필요없게 된다.

---

# 8. 마무리

지금까지 HTTP/0.9부터 HTTP/3까지의 변천 과정과, HTTP/3가 사용하는 QUIC이 TCP의 한계를 어떻게 극복했는지 살펴보았습니다.

이런 과정을 통해 HTTP가 발전해 온 과정을 따라가며 네트워크의 동작 원리를 한층 깊이 이해하게 되어 보람찼습니다. 여러분들도 이 글을 보고 조금이나마 HTTP 3.0에 대해 조금이나마 이해가 되었으면 한다.

---

# 9. 참고자료

https://blog.apnic.net/2022/11/03/comparing-tcp-and-quic/

https://www.f5.com/ko_kr/company/blog/nginx/primer-quic-networking-encryption-in-nginx

https://inpa.tistory.com/entry/WEB-%F0%9F%8C%90-HTTP-30-%ED%86%B5%EC%8B%A0-%EA%B8%B0%EC%88%A0-%EC%9D%B4%EC%A0%9C%EB%8A%94-%ED%99%95%EC%8B%A4%ED%9E%88-%EC%9D%B4%ED%95%B4%ED%95%98%EC%9E%90

https://daleseo.com/quic/
