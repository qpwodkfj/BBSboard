-- GTEC 게시판 테이블 (Supabase SQL Editor 에 붙여넣어 실행해도 됩니다)

create table public.users (
  id bigint generated always as identity primary key,
  username text not null unique,
  password_hash text not null,
  nickname text not null,
  created_at timestamptz not null default now()
);

create table public.posts (
  id bigint generated always as identity primary key,
  title text not null,
  content text not null,
  views integer not null default 0,
  author_id bigint not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index posts_author_id_idx on public.posts (author_id);
create index posts_created_at_idx on public.posts (created_at desc);

create table public.comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.posts(id) on delete cascade,
  author_id bigint not null references public.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index comments_post_id_idx on public.comments (post_id);
create index comments_author_id_idx on public.comments (author_id);

create table public.sessions (
  id text primary key,
  user_id bigint not null references public.users(id) on delete cascade,
  expires_at timestamptz not null
);
create index sessions_user_id_idx on public.sessions (user_id);

create table public.images (
  id uuid primary key default gen_random_uuid(),
  uploader_id bigint references public.users(id) on delete set null,
  content_type text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);
create index images_uploader_id_idx on public.images (uploader_id);

-- 앱 서버만 DB 직접 연결(postgres 역할)로 접근합니다.
-- Supabase 공개 API(anon/authenticated)로는 아무것도 읽거나 쓸 수 없도록 RLS 를 켜고 정책은 만들지 않습니다.
alter table public.users enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.sessions enable row level security;
alter table public.images enable row level security;

revoke all on public.users, public.posts, public.comments, public.sessions, public.images from anon, authenticated;
