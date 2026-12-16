# GTEC 게시판

Next.js + Supabase(PostgreSQL) 게시판입니다. Vercel에 배포해서 사용합니다.
회원가입·로그인, 게시글 CRUD, 리치 텍스트 편집, 이미지 업로드, 댓글 기능을 제공합니다.

## 구성

| 역할 | 서비스 |
|---|---|
| 코드 저장소 | GitHub — 이 저장소에 push 하면 Vercel이 자동으로 다시 배포 |
| 웹 서버 | Vercel (도쿄 리전 `hnd1`) |
| 데이터베이스 | Supabase PostgreSQL (도쿄 리전) |

## 환경 변수

| 이름 | 값 |
|---|---|
| `DATABASE_URL` | Supabase 대시보드 → 상단 **Connect** → **Transaction pooler**(포트 6543) 연결 문자열. `[YOUR-PASSWORD]`를 DB 비밀번호로 바꿔서 넣습니다. |

- **Vercel**: 프로젝트 → Settings → Environment Variables에 `DATABASE_URL`을 넣고 다시 배포(Redeploy)합니다.
- **내 컴퓨터**: `.env.example`을 복사해 `.env.local`을 만들고 같은 값을 넣습니다. (`.env.local`은 GitHub에 올라가지 않습니다.)

## 내 컴퓨터에서 실행

```bash
npm install
npm run dev        # → http://localhost:3000 (Supabase DB에 연결됨)
npm run db:studio  # DB 내용을 화면으로 보기
```

## 데이터베이스

테이블은 `supabase/migrations/0001_init.sql`로 만듭니다. 새 Supabase 프로젝트를 쓸 경우 이 파일 내용을 Supabase **SQL Editor**에 붙여넣고 실행하세요.

- 테이블: `users`, `posts`, `comments`, `sessions`, `images`
- 모든 테이블에 RLS를 켜고 정책을 만들지 않았습니다. 그래서 Supabase 공개 API(anon 키)로는 아무 데이터도 읽거나 쓸 수 없고, 앱 서버만 DB에 직접 연결해 접근합니다.
- Vercel 서버에는 파일을 저장할 수 없어서, 업로드한 이미지는 `images` 테이블에 저장합니다(4MB 이하).

## 기능

| 기능 | 내용 |
|---|---|
| 회원가입 | 아이디 **중복 확인**, 비밀번호 규칙(8~64자, 영문·숫자 포함, 공백 없음), **비밀번호 확인** 일치 검사. 서버에서도 다시 검증 |
| 비밀번호 저장 | **bcrypt**(cost 12) 해시만 저장 |
| 로그인 | httpOnly 쿠키 세션(7일). DB에는 세션 토큰의 SHA-256 해시만 저장 |
| 게시글 | 목록(제목 검색, 페이지네이션, 댓글 수), 상세(조회수), 작성, 수정, 삭제. 수정·삭제는 작성자만 |
| 리치 텍스트 | Tiptap: 제목, 굵게·기울임·밑줄·취소선, 글자색, 형광펜, 정렬, 목록, 인용, 코드, 링크, 이미지, 표 |
| 댓글 | 로그인 사용자 작성, 본인 댓글만 수정·삭제. 글 삭제 시 댓글도 삭제 |
| 보안 | 본문 HTML 허용 목록 정제(XSS 방지), 업로드 파일 형식 검사, 로그인 후 이동 경로는 사이트 내부만 허용 |

## 폴더 구조

```
src/
├─ app/
│  ├─ page.tsx                 게시글 목록
│  ├─ signup/ login/           회원가입·로그인
│  ├─ posts/new/               글쓰기
│  ├─ posts/[id]/              글 상세 + 댓글
│  ├─ posts/[id]/edit/         글 수정
│  ├─ actions/auth.ts          가입·로그인·로그아웃 서버 액션
│  ├─ actions/posts.ts         게시글·댓글·조회수 서버 액션
│  ├─ api/upload/route.ts      이미지 업로드 (DB 저장)
│  └─ uploads/[file]/route.ts  이미지 제공
├─ components/                 화면 컴포넌트
│  └─ ui/                      shadcn/ui 스타일 기본 컴포넌트
├─ db/schema.ts                테이블 정의 (Drizzle)
└─ lib/                        인증, 입력 검증, HTML 정제
supabase/migrations/           DB 테이블 생성 SQL
```

## 디자인

경기과학기술대학교(GTEC) 디자인 시스템: 흰 바탕에 그린(#69b848) 포인트, 각진 모서리, 그림자 없음, Roboto + Noto Sans KR.
색상은 `src/app/globals.css` 맨 위의 CSS 변수에 모여 있습니다.

## 기술 스택

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · shadcn/ui 방식 컴포넌트 · Drizzle ORM · postgres.js · Supabase · Tiptap 3 · bcryptjs · Zod
