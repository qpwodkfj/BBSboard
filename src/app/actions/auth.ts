"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createSession,
  deleteSession,
  hashPassword,
  verifyAgainstDummy,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema, signupSchema, usernameSchema } from "@/lib/validation";

export type UsernameCheck = { ok: boolean; message: string };

/** [중복 확인] 버튼: 아이디 형식과 사용 가능 여부를 확인합니다. */
export async function checkUsername(raw: string): Promise<UsernameCheck> {
  const parsed = usernameSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const [exists] = await db.select({ id: users.id }).from(users).where(eq(users.username, parsed.data)).limit(1);
  return exists
    ? { ok: false, message: "이미 사용 중인 아이디입니다." }
    : { ok: true, message: "사용할 수 있는 아이디입니다." };
}

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const input = {
    username: String(formData.get("username") ?? ""),
    nickname: String(formData.get("nickname") ?? ""),
    password: String(formData.get("password") ?? ""),
    passwordConfirm: String(formData.get("passwordConfirm") ?? ""),
  };
  const values = { username: input.username, nickname: input.nickname };

  // 클라이언트에서 확인했더라도 서버에서 한 번 더 검증합니다.
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors, values };
  }

  const { username, nickname, password } = parsed.data;
  const check = await checkUsername(username);
  if (!check.ok) return { fieldErrors: { username: check.message }, values };

  const passwordHash = await hashPassword(password); // 평문은 저장하지 않습니다.
  try {
    await db.insert(users).values({ username, nickname, passwordHash });
  } catch {
    // 동시에 같은 아이디로 가입하는 경우 UNIQUE 제약에 걸립니다.
    return { fieldErrors: { username: "이미 사용 중인 아이디입니다." }, values };
  }

  redirect(`/login?registered=1&username=${encodeURIComponent(username)}`);
}

/** 외부 사이트로의 리다이렉트를 막고 사이트 내부 경로만 허용합니다. */
function safeNext(next: FormDataEntryValue | null) {
  const v = typeof next === "string" ? next : "";
  return v.startsWith("/") && !v.startsWith("//") ? v : "/";
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });
  const values = { username: String(formData.get("username") ?? "") };
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };

  const [user] = await db.select().from(users).where(eq(users.username, parsed.data.username)).limit(1);
  const ok = user
    ? await verifyPassword(parsed.data.password, user.passwordHash)
    : await verifyAgainstDummy(parsed.data.password);

  // 아이디·비밀번호 중 무엇이 틀렸는지 알려주지 않습니다.
  if (!user || !ok) return { error: "아이디 또는 비밀번호가 올바르지 않습니다.", values };

  await createSession(user.id);
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
