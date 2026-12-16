import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";

const SESSION_COOKIE = "session";
const SESSION_DAYS = 7;
const BCRYPT_COST = 12;

// ---------- 비밀번호 (bcrypt: 솔트 포함 단방향 해시) ----------

export function hashPassword(plain: string) {
  return bcrypt.hash(plain, BCRYPT_COST);
}

export function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

// 존재하지 않는 아이디로 로그인할 때도 같은 시간이 걸리게 해서
// 응답 시간으로 아이디 존재 여부를 알아내지 못하게 합니다.
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", BCRYPT_COST);
export async function verifyAgainstDummy(plain: string) {
  await bcrypt.compare(plain, DUMMY_HASH);
  return false;
}

// ---------- 세션 ----------

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

/** 로그인 성공 시 호출: DB 에는 토큰의 해시만, 쿠키에는 원본 토큰을 저장합니다. */
export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ id: sha256(token), userId, expiresAt });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function deleteSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, sha256(token)));
  store.delete(SESSION_COOKIE);
}

export type CurrentUser = { id: number; username: string; nickname: string };

/** 현재 로그인한 사용자 (없으면 null). 한 요청 안에서는 한 번만 조회합니다. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const id = sha256(token);
  const [row] = await db
    .select({
      id: users.id,
      username: users.username,
      nickname: users.nickname,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, id))
    .limit(1);

  if (!row) return null;
  if (row.expiresAt.getTime() < Date.now()) {
    await db.delete(sessions).where(eq(sessions.id, id));
    return null;
  }
  return { id: row.id, username: row.username, nickname: row.nickname };
});

/** 로그인이 필요한 페이지/액션에서 사용: 비로그인 시 로그인 페이지로 보냅니다. */
export async function requireUser(next?: string) {
  const user = await getCurrentUser();
  if (!user) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  return user;
}
