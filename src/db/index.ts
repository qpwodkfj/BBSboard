import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url && process.env.NEXT_PHASE !== "phase-production-build") {
  throw new Error("DATABASE_URL 환경 변수가 없습니다. .env.local 파일 또는 Vercel 환경 변수를 확인하세요.");
}

// 개발 중 핫 리로드로 연결이 계속 늘어나지 않도록 전역에 보관합니다.
const globalForDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> };

const client =
  globalForDb.pg ??
  postgres(url ?? "postgres://localhost/unset", {
    // Supabase 트랜잭션 풀러(포트 6543)는 prepared statement 를 지원하지 않습니다.
    prepare: false,
    // 서버리스(Vercel)에서는 함수 하나당 연결을 적게 유지합니다.
    max: process.env.VERCEL ? 1 : 5,
    idle_timeout: 20,
  });
if (process.env.NODE_ENV !== "production") globalForDb.pg = client;

export const db = drizzle(client, { schema });
