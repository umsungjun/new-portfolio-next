# Next Portfolio(https://next-umsungjun.vercel.app/)

<img width="100%" src="docs/readme-cover.png"/>

> **2026년 11월 5일까지 관리했습니다.**
>
> 지금은 주소만 살려 둔 보관 상태이고, 검색엔진 색인에서는 뺐습니다(noindex).
>
> 보관하면서 Supabase 와 관리자 화면을 걷어 냈습니다. 질문·답변은 `lib/server/qna.json` 에, 이미지는 `public/images/` 에 있어 저장소만으로 열립니다.

## 프로젝트 소개

Next Portfolio는 기존에 React로 개발된 New Portfolio(https://github.com/umsungjun/new_portfolio)를 Next.js로 마이그레이션한 프로젝트입니다.

2년간의 실무 경험을 통해 습득한 기술들을 바탕으로 제작되었으며, 데이터 관리와 렌더링 최적화에 중점을 두었습니다. 실무에서 접할 수 없었던 Next.js를 학습하고 활용하기 위한 목적으로 개발했습니다.

## 기존 React 프로젝트와의 차이점 및 개선점

```
1. 데이터 관리 방식 개선

기존에는 Google Cloud Sheet를 데이터 저장소처럼 활용하였으나, 실무 경험을 쌓으며 데이터베이스를 활용한 관리 방식이 더 효율적이라는 점을 깨달았습니다.

이를 개선하기 위해 Supabase를 도입하여 Question, Answer 테이블을 생성하고 Prisma ORM을 활용하여 데이터 조작을 보다 쉽게 수행할 수 있도록 했습니다.

2. CSR과 SSR의 적절한 조합

SSR(Server-Side Rendering): 웹 화면의 좌측 소개 영역은 SSR을 사용하여 빠르게 렌더링되도록 구현하였습니다.

CSR(Client-Side Rendering): 우측 질문-답변 UI(채팅 영역)은 CSR 방식을 적용하여 사용자와의 상호작용이 원활하도록 구성했습니다.

3. Next.js 활용 극대화

기존 React 프로젝트는 CSR 중심이었지만, Next.js의 서버 컴포넌트 기능을 활용하여 성능과 SEO를 최적화하였습니다.

Next.js의 Metadata API를 사용하여 각 언어별 title, description, keywords를 동적으로 설정하여 SEO를 강화했습니다.

4. 모바일 반응형 대응

데스크탑에서는 좌측 소개 영역(@side)과 우측 채팅(@chat)을 2단으로 배치하지만, 모바일(1055px 미만)에서는 소개 영역이 숨겨져 방문자가 프로필 정보를 볼 수 없는 문제가 있었습니다.

이를 개선하기 위해 채팅 상단에 프로필 이미지·소개·연락처·소셜 링크와 "대화 시작하기" CTA를 담은 모바일 전용 히어로 인트로를 추가하고, 고정 너비였던 채팅 컨테이너를 화면에 맞게 반응형으로 조정했습니다.

5. 참고 영상 자체 호스팅

답변의 참고 영상을 YouTube 임베드(react-player)로 띄우다 보니 YouTube 플레이어 스크립트와 iframe을 함께 불러와야 했고, 원본 영상이 비공개로 바뀌거나 지워지면 포트폴리오에서도 같이 사라졌습니다.

영상을 프로젝트(public/videos/answers/)로 옮기고 네이티브 <video>로 재생해 외부 의존을 없앴습니다. 재인코딩으로 영상 2개의 용량도 40.5MB에서 25.5MB로 줄였습니다.

6. 미디어 용량 정리

보관 전환 뒤 Vercel 에서 배포 저장소 10GB 한도를 넘었다는 안내를 받았습니다. 배포마다 public/ 미디어가 통째로 실리기 때문에 이 용량부터 줄였습니다.

참고 이미지 GIF 9개는 무음 mp4 로 바꿔 GIF 처럼 자동·반복 재생합니다(33.3MB → 2.2MB). Compass 데모 영상은 CRF 30 으로 다시 인코딩했습니다(21.1MB → 13.8MB).
```

### 프로젝트 사용 기술

```
Next.js(15.1.4), TypeScript, Tailwind CSS, Zustand, next-intl, Prisma, Supabase (Prisma·Supabase 는 2026-11 보관 때 제거)
```

## 커밋 컨벤션

```
Feat : 새로운 기능을 추가하는 경우
Fix : 버그를 고친경우
Docs : 문서를 수정한 경우
Style : 코드 포맷 변경, 세미콜론 누락, 코드 수정이 없는경우
Refactor : 코드 리펙토링
Test : 테스트 코드 추가 및 리팩토링
Chore : 빌드 업무 수정, 패키지 매니저 수정
Design : CSS 등 UI 디자인 변경
Rename : 파일명(or 폴더명) 수정
Remove : 코드(파일) 삭제
```

## 트러블 슈팅 기록

### 1. Hydration failed 오류 해결

```
문제점: .env 파일에서 PUBLIC_PHONE_NUMBER를 사용했을 때 Hydration 오류 발생

해결 방법
- 기존 `.env` 파일에 있었던 상수 `PUBLIC_PHONE_NUMBER`를 `NEXT_PUBLIC_PHONE_NUMBER`로 변경하여 해결
- `NEXT_PUBLIC_PHONE_NUMBER`는 클라이언트에서 접근 가능, `PHONE_NUMBER`는 서버 컴포넌트에서 접근 가능

📌 참고 문서: [Next.js Hydration Error] (https://nextjs.org/docs/messages/react-hydration-error)
```

### 2. next-intl의 getTranslations 작동 오류 해결

```
문제점: 서버 컴포넌트에서 getTranslations() 작동 오류

해결 방법
- getTranslations()에 locale 값을 명시적으로 전달

export default async function Side({ params }: SideProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale });
}

```

### 3. Next.js 15.2.3에서 generateMetadata 함수 작동 오류 해결

```
문제점: Next.js 15.2.3에서 generateMetadata 함수가 호출되지 않는 문제 발생

해결 방법
- Next.js 버전을 15.1.4로 다운그레이드하여 정상 동작 확인
- Next.js의 Metadata API를 활용하여 SEO 메타데이터를 동적으로 생성하도록 수정
- 다국어 지원을 위해 locale에 따라 title, description, keywords 등을 설정
```
