# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

Next.js 15 풀스택 포트폴리오 애플리케이션 (React에서 마이그레이션). 사용자가 미리 정의된 질문을 선택하면 애니메이션과 함께 답변(선택적 미디어 포함)이 표시되는 채팅 스타일 UI. Vercel에 배포: https://next-umsungjun.vercel.app/

**2026-11-05 까지 관리하고 보관 상태로 전환.** 주소는 살려 두고 검색엔진 색인에서만 뺐다. 외부 의존(Supabase·Google Drive)을 걷어 내 저장소만으로 열린다.

- 색인 제외는 `layout.tsx` 의 `robots` meta 와 `next.config.ts` 의 `X-Robots-Tag` 헤더 두 겹. `robots.txt` 는 `Allow: /` 로 둔다. Disallow 로 막으면 크롤러가 noindex 를 못 읽어 이미 색인된 페이지가 남는다
- 사이트맵과 Google·Naver 사이트 소유 확인 태그는 지웠다. Microsoft Clarity 는 남겨 둔다

## 명령어

- `pnpm dev` — Turbopack 개발 서버
- `pnpm build` — 프로덕션 빌드
- `pnpm lint` — ESLint 실행
- `pnpm prettier` — Prettier로 전체 파일 포맷팅
- `pnpm download:i18n` — Google Sheets에서 번역 파일을 `messages/` 디렉토리로 동기화 (`i18n/credentials.js` Google 서비스 계정 파일 필요, `.gitignore`에 포함됨)

**Node.js:** `package.json` `engines.node`를 **24.x**로 고정한다. Vercel은 이 값을 프로젝트 설정보다 우선해 빌드·함수를 24.x 최신 패치로 돌린다. 로컬도 Node 보안 릴리스가 나오면 같은 24.x 최신 패치로 올린다.

**테스트:** Playwright e2e (`pnpm test:e2e`, 개발 서버를 띄워 돈다). 언어 전환 테스트 2개는 개발 모드에서만 뜨는 Agentation 도구의 "Learn more" 링크가 `getByRole("link", { name: "A" })` 에 먼저 걸려 실패한다

## 기술 스택

- **프레임워크:** Next.js 15, React 19, TypeScript (strict 모드)
- **스타일링:** Tailwind CSS 3 (커스텀 브레이크포인트 `web: 1055px`) + CSS 변수 기반 테마
- **상태 관리:** Zustand — `useChatStore` (sessionStorage 영속), `useThemeStore` (URL `?theme=` 파라미터 영속)
- **데이터 페칭:** SWR (클라이언트), `lib/server/qna.json` 을 읽는 API 라우트 (서버)
- **i18n:** next-intl — 한국어(기본) 및 영어, `localePrefix: "as-needed"` 설정으로 기본 언어(한국어)는 URL prefix 없음, 영어만 `/en` prefix 포함
- **폰트:** Pretendard Variable (layout에서 CDN으로 로드)

## 아키텍처

### 라우팅 & 렌더링

모든 페이지는 `app/[locale]/` 하위에 위치. URL 구조:

- `/` — 한국어 홈 (기본 locale, prefix 없음)
- `/en` — 영어 홈

미들웨어(`middleware.ts`)가 구형 경로를 301 영구 리다이렉트로 처리:

- `/home`, `/ko/home` → `/`
- `/en/home` → `/en`
- trailing slash 정규화 (예: `/en/` → `/en`)
- 유효하지 않은 경로는 모두 `/`로 리다이렉트

홈 페이지는 **Next.js 병렬 라우트** 사용:

- `@chat/` — 클라이언트 사이드 렌더링 채팅 인터페이스 (모바일 `w-full`, `web`(1055px) 이상 475px 고정)
- `@side/` — 서버 사이드 렌더링 프로필/연락처 섹션 (1055px 미만에서 숨김, 대신 `@chat`의 모바일 히어로가 프로필 정보를 노출). 화면 높이에 맞춘 영역이라 낮은 화면에서는 사이드 안에서 스크롤한다(`overflow-y-auto` + 안쪽 `my-auto`, items-center 로 가운데 두면 넘칠 때 위쪽이 잘린다)

### API 라우트

- `GET /api/question` — ID 순으로 정렬된 전체 질문 반환
- `POST /api/answer` — `{ id: number }`를 받아 해당 질문의 답변 반환

둘 다 `{ success: boolean, data: T[] }` 형태로 응답.

### 데이터 (`lib/server/qna.json`)

질문 18개 · 답변 36개. 2026-11-05 보관하면서 Supabase 의 공개 질문·답변을 그대로 떠 왔고, 관리자 화면(`/admin`)과 Prisma 는 지웠다. 내용을 고칠 일이 생기면 이 JSON 을 직접 고친다.

- 타입은 `lib/client/type.ts` 의 `Question` · `Answer`. 읽기는 `lib/server/qna.ts`
- `mediaUrl` 은 IMAGE·VIDEO 모두 `public/` 아래 경로. 이미지는 `public/images/answers/answer-{답변 id}.{mp4|webp}`, 영상은 `public/videos/answers/{슬러그}.mp4`
- 답변 이미지는 Drive 원본이 아니라 사이트가 보여 주던 Drive 썸네일(w640)을 받은 것. 원본 GIF 는 최대 90MB 라 넣지 않았다
- 움짤은 GIF 가 아니라 무음 mp4 다. mediaType 은 IMAGE 그대로 두고 `@chat/_lib/media.ts` 의 `isVideoSrc` 가 확장자로 갈라 자동·반복 재생한다. GIF 9개 33.3MB 가 mp4 로 2.2MB
- 움짤을 새로 넣을 때는 `ffmpeg -i x.gif -movflags +faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -crf 26 -an x.mp4`. 정지 이미지는 WebP(`cwebp -q 85`)

### 채팅 흐름

1. `SelectQuestion`이 SWR로 질문을 가져오고, 이미 질문한 항목을 필터링
2. 사용자가 질문 클릭 → Zustand 스토어에 추가 → POST `/api/answer`로 답변 페칭
3. 답변은 1초 로딩 애니메이션 후 텍스트 + 선택적 미디어 표시
4. 채팅 기록은 sessionStorage 기반 Zustand 스토어에 저장 (세션마다 초기화)
5. 초기 인사 메시지 2개는 하드코딩(ID 998, 999)으로 API 조회 없이 스토어 초기값으로 설정
6. 모바일(`web` 미만)에서는 채팅 스크롤 영역 최상단에 `MobileHero`(`@chat/_components/mobileHero.tsx`) 노출 — 프로필 이미지·소개·연락처·소셜 링크 + "대화 시작하기" CTA(채팅 영역으로 스크롤). `web:hidden`으로 데스크탑에서는 숨기고 `@side`가 대신 노출. 스크롤 로직은 `body.tsx`의 `scrollElementToTop` 헬퍼를 `scrollToLastQuestion`/`scrollToChat`이 공유

미디어 렌더링: 답변 이미지는 확대본과 같은 파일을 쓰려고 일반 `<img>`(mp4 움짤은 `autoPlay loop muted` `<video>`), 참고 영상은 컨트롤이 붙은 네이티브 `<video>`. 프로필 이미지 슬라이더는 Swiper 와 Next.js `<Image>` 로 `public/images/profile/` 을 쓴다.

참고 영상은 YouTube 임베드 대신 `public/videos/answers/`에 직접 둠. 새 영상을 넣을 때:

- H.264 mp4로 `-movflags +faststart`를 걸어 인코딩 (moov가 앞에 있어야 다 받기 전에 재생 시작)
- 같은 이름의 `.jpg` 포스터를 함께 둠 (`answer.tsx`의 `getVideoPosterUrl`이 확장자만 바꿔 찾음)
- CRF 30 · AAC 64k 로 재인코딩해 십여 MB 안쪽으로 유지. Vercel Hobby 는 팀 전체 배포 저장소가 10GB 이고 남아 있는 배포마다 `public/` 이 통째로 실린다

### 멀티 테마 시스템

5가지 테마 지원: Light(기본), Dark, Ocean, Rose, Forest.

- `app/globals.css`에서 `[data-theme]` 속성 선택자로 CSS 변수 정의 (`--color-bg-*`, `--color-text-*`, `--color-border-*` 등)
- Light/Dark: 전체 CSS 변수 독립 정의, Ocean/Rose/Forest: Light 기반 포인트 컬러 오버라이드
- `components/themeProvider.tsx`가 `<html data-theme="...">` 속성 및 0.3초 전환 관리
- `components/themeToggle.tsx`가 컬러 스와치 드롭다운 UI 제공
- `store/useThemeStore.ts`에서 상태 관리, URL `?theme=` 파라미터로 영속 (localStorage 미사용)

### i18n

- 라우팅 설정: `i18n/routing.ts` — 래핑된 Next.js 네비게이션 API 내보냄 (Link, redirect, usePathname, useRouter). next/navigation 대신 이 파일에서 import 해야 함.
- 서버 요청 설정: `i18n/request.ts`
- 번역 파일: `messages/ko.json`, `messages/en.json` (총 19개 키)
- DB 콘텐츠는 이중 언어: `contentKo` / `contentEn` 필드, 컴포넌트에서 locale에 따라 선택
- `lib/client/constants.ts`에 `LOCALE_KO`, `LOCALE_EN`, `SUPPORTED_LOCALES` 상수 정의

### 코드 구조 컨벤션

- `_components/` — 라우트 전용 컴포넌트 (해당 경로에만 사용, colocate)
- `_lib/` — 라우트 전용 유틸/상수
- `components/` (루트) — 앱 전역 공유 컴포넌트
- `lib/client/` — 클라이언트용 타입/상수 (`type.ts`, `constants.ts`)
- `lib/server/` — 서버 전용 모듈 (질문·답변 데이터 `qna.json` · `qna.ts`)

### 공유 컴포넌트 (`components/`)

- `swrProvider.tsx` — SWR 전역 설정 프로바이더
- `themeProvider.tsx` — `data-theme` 속성 및 테마 전환 관리
- `themeToggle.tsx` — 테마 선택 드롭다운 UI
- `channelTalk.tsx` — Channel.io 채팅 위젯 초기화
- `profileSwiper.tsx` — 프로필 이미지 카드 슬라이더 (Swiper EffectCards), `@side`·모바일 히어로 공용
- `contactInfo.tsx` — 연락처 마스킹/복사 버튼, `@side`·모바일 히어로 공용
- `socialLinks.tsx` — 깃허브·블로그·링크드인 링크 카드, `@side`·모바일 히어로 공용
- `youtubeChannels.tsx` — 운영 중인 채널(SUNGJUNN·3초 개발 면접·3초 경제 상식) 카드와 유튜브·인스타그램 버튼, `@side`(compact 가로 세 칸)·모바일 히어로(list, 한 줄 소개 포함) 공용. 채널 데이터와 한·영 소개는 `lib/client/constants.ts` 의 `YOUTUBE_CHANNELS`(i18n 시트 동기화 대상 아님). 사진은 `public/images/channels/`

### 환경 변수

클라이언트 (`NEXT_PUBLIC_`): `PHONE_NUMBER`, `MAIL`, `CHANNEL_PLUGIN_KEY`
서버 쪽 환경 변수는 없다. Vercel 에 남은 `DATABASE_URL` · `DIRECT_URL` · `ADMIN_*` · `NEXT_PUBLIC_GOOGLE_DRIVE_IMG_URL` 은 더 읽지 않는다

## 커밋 컨벤션

한국어 커밋 메시지, 접두사: `Feat`, `Fix`, `Docs`, `Style`, `Refactor`, `Test`, `Chore`, `Design`, `Rename`, `Remove`

## 코드 스타일

- Prettier: 큰따옴표, 2칸 들여쓰기, trailing comma ES5
- `@trivago/prettier-plugin-sort-imports`로 import 순서 강제: CSS → React → Next → `@/` 별칭 → node_modules → 상대 경로
- 경로 별칭: `@/*`는 프로젝트 루트에 매핑
- **문서화 주석은 JSDoc 형식 사용**: 컴포넌트·공유 함수·복잡한 유틸의 설명 주석은 JSDoc(`@param`, `@returns`, `@example` 등 태그) 형식으로 작성. 단 모든 태그를 매번 다 적을 필요는 없고, 자명한 코드에는 생략 가능 — 재사용되거나 의도·사용법이 한눈에 안 들어오는 경우에 한해 작성.
