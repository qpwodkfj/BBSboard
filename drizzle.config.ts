import { defineConfig } from "drizzle-kit";

// `npm run db:studio` 로 Supabase DB 내용을 볼 때 사용합니다. (.env.local 의 DATABASE_URL)
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
