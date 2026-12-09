# 웹 페이지 본문 추출

## Decisions

- 본문 추출은 defuddle 라이브러리로 합니다. 사용자가 지정한 필수 조건입니다.
- 페이지 HTML은 서버(Route Handler)에서 가져와 linkedom으로 DOM을 만든 뒤 `defuddle/node`에 넘깁니다. 브라우저에서 다른 사이트 HTML을 직접 받지 않습니다.
- defuddle 호스팅 API(`defuddle.md/<url>`)는 쓰지 않습니다.

## Boundaries

- 로그인·유료 구독 페이지, 자바스크립트로만 본문을 그리는 페이지는 추출 실패로 처리합니다. 헤드리스 브라우저 렌더링은 하지 않습니다.
- 서버가 사용자가 넣은 임의 URL을 가져오지만, 내부망 주소 차단이나 요청 크기 제한 같은 하드닝은 하지 않습니다. 공개 배포 상태에서 내부망 요청 악용 위험이 남아 있습니다.

## Why

defuddle은 페이지를 스스로 가져오지 않고 이미 만든 DOM `Document`를 받습니다. 브라우저에서 다른 사이트 HTML을 받는 요청은 CORS로 대부분 막히므로 서버를 거쳐야 합니다. 호스팅 API는 외부 요청 한도와 API 키에 기대게 되고, 라이브러리 사용이 요구 사항이라 택하지 않았습니다. 하드닝은 이 저장소의 검증·리뷰 예산(`AGENTS.md`)상 스펙이 요구하지 않아 범위 밖입니다.

## Reconsider when

- defuddle이 URL을 받아 직접 가져오는 공식 API를 내거나, 브라우저 번들만으로 같은 품질을 낼 수 있게 되면 서버 경유를 다시 봅니다.
- 서비스를 강의용 데모 이상으로 공개 운영하게 되면 임의 URL 요청 하드닝을 다시 봅니다.

## Evidence worth preserving

- `defuddle/node`는 이 프로젝트 `package.json`에 `"type": "module"`이 없어도 Next.js 16.4.5 Route Handler에서 그대로 import되어 배포까지 동작했습니다.
- `https://react.dev/blog/2024/12/05/react-19`는 저자와 게시일을 주지 않습니다. defuddle 메타데이터는 항목별로 빠질 수 있다는 전제로 화면을 만듭니다.
