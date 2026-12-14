---
slug: docker
title: docker란?
description: docker에 대해서
date: 2026-12-14
tags:
  - normaltic-study
  - docker
cover: docker란?
---

# 1. Docker란 무엇인가?

컨테이너화를 사용하여 응용 프로그램의 배포, 확장 및 관리를 자동화할 수 있는 오픈 소스 플랫폼입니다.
응용 프로그램을 실행하는데 필요한 모든 것을 가볍고 격리된 환경을 제공합니다.

> Container화

- 코드, 실행 시간, 시스템 도구 및 라이브러리 등을 포함, 응용 프로그램과 해당 종속성을 표준화된 단위로 패키징하여 일관되게 배포하고 실행하는 것

말로만 들어서는 무슨 말인지 잘 모르겠다. Docker Architecture의 동작과정을 살펴보면서 Docker를 좀 더 자세히 이해하도록 하자.

---

# 2. Docker Architecture 이해하기

![346](attachments/IMG-20261210120100558.gif)

<img src="/attachments/IMG-20261210120100558.gif" alt="docker Architecture">

이미지 출처: https://www.linkedin.com/posts/sina-riyahi_docker-architecture-docker-is-an-indispensable-share-7385307491208704000-2djZ/

> 용어 정리

- Client: Docker 명령어를 사용하여 컨테이너를 실행, 관리, 모니터링하고, 이미지를 빌드하거나 다운로드할 수 있습니다.

- Docker Host(Docker Daemon):
  - Docker 컨테이너를 실행하는 데 사용하는 서버(Server)를 의미합니다.
  - Docker 데몬을 실행하여 컨테이너를 생성, 시작, 중지 및 관리를 수행하는 역할을 수행

- Docker Registry
  - Docker 이미지를 저장하고 관리하는 중앙 집중식 저장소
  - 공식적인 도커 레지스트리로, 도커 허브를 통해서 Docker 이미지를 공유하거나 검색할 수 있다.

- Docker Image
  - 도커 컨테이너를 실행하기 위한 파일과 설정 정보를 포함하는 컨테이너의 템플릿을 의미 (자바 클래스 같은 느낌)
  - 이미지는 Dockerfile이라는 파일에 정의되어 사용자가 원하는 배포환경을 정의할 수 있습니다.

- Docker Container
  - 실행 가능한 이미지의 인스턴스를 의미합니다.
    - 즉, Dockerfile로 정의된 붕어빵틀(이미지)를 Docker Registry에서 가지고 와(다운) 실제 붕어빵(컨테이너)를 만드는 작업을 수행

즉, Docker는 Dockerfile이라는 레시피로 붕어빵틀(이미지)를 만들고, 그 틀로 어디서나 똑같은 붕어빵(컨테이너)를 찍어내는 도구입니다.

이 때문에 Docker를 통해서 다양한 사용자 구성에서도 동일한 실행 환경을 제공하여 협업을 효율적으로 할 수 있습니다.

그렇다면 이렇게 생성된 여러 컨테이너들을 Docker에서는 어떻게 관리하고 있을까?

---

# 3. Docker Compose

여러 컨테이너가 함께 실행되는 환경에서, 하나의 파일 내에 정의하여 여러 컨테이너를 관리하기 위한 도구를 의미합니다.

> 예시 설명

웹 프로젝트에서는 데이터 저장을 위한 MySQL 같은 데이터베이스와 리버스 프록시 구성을 위한 Nginx, Apache 같은 웹 서버가 함께 필요합니다. 이들을 각각 컨테이너로 생성하고 구축하면 관리가 번거로워집니다. 이때 Docker Compose를 사용하면 여러 컨테이너를 한 번에 정의하고 실행할 수 있어 환경 구성과 관리가 훨씬 쉬워집니다.

> compose.yaml

docker compose 설정 파일입니다. 아래 예시를 통해서 여러 개의 컨테이너를 동시에 관리하는 것을 알 수 있습니다.

```compose.yaml
services:
  mysql:
    image: mysql:9.3
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: blog
      MYSQL_USER: blog
      MYSQL_PASSWORD: ${DB_PASSWORD}

...

  api:
    build: ./server
    restart: unless-stopped
    environment:
      DB_HOST: mysql

```

---

# 4. docker compose 명령어

| 명령어                 | **설명**                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| docker compose up      | Docker Compose 파일에 정의된 모든 서비스를 시작합니다. 필요한 이미지를 자동으로 다운로드하고 컨테이너를 생성, 시작합니다. |
| docker compose down    | 실행 중인 모든 서비스를 중지하고 컨테이너, 네트워크, 볼륨을 제거합니다.                                                   |
| docker compose ps      | Docker Compose에 의해 관리되는 현재 실행 중인 서비스의 상태를 보여줍니다.                                                 |
| docker compose start   | 이전에 생성된 서비스를 시작합니다.                                                                                        |
| docker compose stop    | 실행 중인 서비스를 중지합니다.                                                                                            |
| docker compose build   | 서비스를 빌드합니다.                                                                                                      |
| docker compose logs    | 서비스의 로그를 출력합니다.                                                                                               |
| docker compose pull    | 서비스에 필요한 모든 이미지를 다운로드합니다.                                                                             |
| docker compose restart | 서비스를 재시작합니다. <br>(주의사항, compose.yaml의 변경사항을 인식하진 않고 단순 재시작을 의미)                         |

> `docker compose up -d`: docker compose 파일에 정의된 모든 서비스를를 백그라운드에서 실행하겠다

> `docker compose down -v`: 도커에 올라간 컨테이너, 네트워크, 볼륨(-v)까지 삭제

---

# 5. Dockerfile 이해하기

> 실습 파일을 통해 Dockerfile을 이해하도록 해보자

```Dockerfile
FROM php:8.4-apache

RUN sed -i 's/Options -Indexes/Options +Indexes/' /etc/apache2/conf-available/docker-php.conf

RUN sed -i 's/^#AddDefaultCharset UTF-8/AddDefaultCharset UTF-8/' /etc/apache2/conf-available/charset.conf

COPY <<EOF /etc/apache2/conf-available/no-cache.conf
FileETag None
Header always set Cache-Control "no-store, no-cache, must-revalidate, max-age=0"
Header always set Pragma "no-cache"
Header unset ETag
Header unset Last-Modified
RequestHeader unset If-Modified-Since
RequestHeader unset If-None-Match
EOF

RUN a2enmod headers && a2enconf no-cache

WORKDIR /var/www/html

EXPOSE 80
```

> `FROM php:8.4-apache`

Apache와 PHP가 설치된 이미지을 가져옵니다.

> `sed 's/찾을문구/바꿀문구/' 파일명`

`RUN sed -i 's/Options -Indexes/Options +Indexes/' /etc/apache2/conf-available/docker-php.conf`

- Apache 설정 파일 `docker-php.conf`에서 `Options -Indexes`(디렉터리 목록 차단)를 `Options +Indexes`(디렉터리 목록 허용)로 바꿔서, `index.php`가 없는 폴더에 접속하면 파일 목록이 보이게 하는 명령입니다.

`RUN sed -i 's/^#AddDefaultCharset UTF-8/AddDefaultCharset UTF-8/' /etc/apache2/conf-available/charset.conf`

- Apache 설정 파일 `charset.conf`에서 주석 처리된 `#AddDefaultCharset UTF-8`의 `#`을 제거해, 서버 응답의 기본 문자셋을 UTF-8로 적용(한글 깨짐 방지)하는 명령입니다.

> `COPY <<EOF ... EOF`

Docker가 `<<EOF`부터 `EOF` 사이의 줄들을 파일 내용으로 읽고 이미지 안에 `/etc/apache2/conf-available/no-cache.conf` 파일을 새로 생성하고 그 내용을 채웁니다.

- 해당 내용은 웹 캐시를 전부 제거하는 내용(캐시를 제공하는 max-age, etag 등을 전부 무효화함)

> `RUN a2enmod headers && a2enconf no-cache`

mod_headers 모듈을 활성화화여 응답 헤더를 수정할 수 있는 기능을 킨 다음 앞에서 만든 `no-cache.conf` 설정을 활성화합니다.

> `WORKDIR /var/www/html`

해당 이미지에서 생성된 컨테이너 안에서 작업을 시작할 기본 폴더를 `var/www/html`로 정해, 접속할 때 웹 루트에서 시작하도록 한다.

> `EXPOSE 80`

해당 이미지에서 생성된 컨테이너는 80번 포트를 사용한다고 설정한다.

---

# 6. compose.yaml 이해하기

> 실습 파일을 통해 Dockerfile을 이해하도록 해보자

```docker-compose.yml
services:
	web:
		build: .
		container_name: sss_server
		ports:
			- "9991:80"
		volumes:
			- ./src:/var/www/html
```

> `services:`

- 실행할 서비스들을 정의하기 위해 보통 제일 상단에 서술한다.

> `web:`

- 실행하는 서비스 이름 서술한 것입니다.
  - web은 보통 웹 서버 의미

> `build: .`

- 웹 서버를 어떻게 빌드할지 기술한 것입니다.
  - 현재 폴더의 Dockerfile로 이미지를 빌드해서 사용한다는 의미

> `container_name: sss_server`

- 컨테이너 이름을 `sss_server`로 설정한다는 의미입니다.

> `ports: 9991:80`

- 내 컴퓨터 포트 9991번을 컨테이너 포트 80번으로 연결한다는 의미

> `volumes: ./src:/var/www/html`

- 내 컴퓨터의 `./src` 폴더를 컨테이너의 `/var/www/html`에 연결한다는 의미

---

# 7. 내가 이해한 Docker compose 동작과정 정리하기

1. `docker-compose.yml`을 읽어 어떤 서비스(컨테이너)를 만들지 파악한다.

2. 서비스에 `image:`가 있으면 Doker Registery(Docker Hub)에서 이미지를 다운받는다.
3. 서비스에 `build:`가 있으면 프로젝트의 Dockerfile로 이미지를 직접 빌드한다.

4. 추가적으로 yml에 선언된 서비스에 만약 필요한 네트워크와 볼륨이 있다면 생성합니다.

5. 이렇게 생성한 여러 컨테이너들을 `up`, `down`, `restart`, `logs` 같은 명령으로 한 번에 관리한다.

---

# 8. 참고자료

https://docs.docker.com/learn/paths/get-started-with-docker-containers/

https://adjh54.tistory.com/503?category=1153038

https://adjh54.tistory.com/352?category=1153038

https://www.linkedin.com/posts/sina-riyahi_docker-architecture-docker-is-an-indispensable-share-7385307491208704000-2djZ/

https://seosh817.tistory.com/387
