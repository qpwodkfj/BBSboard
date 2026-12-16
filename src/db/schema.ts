import { bigint, customType, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// 실제 테이블은 supabase/migrations/*.sql 로 만듭니다. 이 파일은 그 구조를 코드에서 쓰기 위한 정의입니다.

const id = () => bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

/** 회원 — 비밀번호는 bcrypt 해시만 저장합니다. */
export const users = pgTable("users", {
  id: id(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  nickname: text("nickname").notNull(),
  createdAt: createdAt(),
});

/** 게시글 — content 는 정제(sanitize)된 HTML 입니다. */
export const posts = pgTable(
  "posts",
  {
    id: id(),
    title: text("title").notNull(),
    content: text("content").notNull(),
    views: integer("views").notNull().default(0),
    authorId: bigint("author_id", { mode: "number" })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("posts_author_id_idx").on(t.authorId), index("posts_created_at_idx").on(t.createdAt)],
);

/** 댓글 — 일반 텍스트로 저장하고, 화면에서는 React 가 자동으로 이스케이프합니다. */
export const comments = pgTable(
  "comments",
  {
    id: id(),
    postId: bigint("post_id", { mode: "number" })
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    authorId: bigint("author_id", { mode: "number" })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("comments_post_id_idx").on(t.postId), index("comments_author_id_idx").on(t.authorId)],
);

/** 로그인 세션 — 쿠키 토큰의 SHA-256 해시를 id 로 저장합니다. */
export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: bigint("user_id", { mode: "number" })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)],
);

/** 업로드 이미지 — Vercel 서버에는 파일을 저장할 수 없어서 DB 에 보관합니다. */
export const images = pgTable(
  "images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    uploaderId: bigint("uploader_id", { mode: "number" }).references(() => users.id, { onDelete: "set null" }),
    contentType: text("content_type").notNull(),
    data: bytea("data").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("images_uploader_id_idx").on(t.uploaderId)],
);

export type User = typeof users.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Comment = typeof comments.$inferSelect;
