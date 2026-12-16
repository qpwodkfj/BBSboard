import { z } from "zod";

/** 아이디: 영문 소문자로 시작, 영문 소문자·숫자·밑줄 4~20자 */
export const usernameSchema = z
  .string()
  .trim()
  .regex(/^[a-z][a-z0-9_]{3,19}$/, "아이디는 영문 소문자로 시작하는 4~20자(영문 소문자·숫자·_)여야 합니다.");

/** 비밀번호 규칙 — 클라이언트 체크리스트와 서버 검증이 같은 규칙을 씁니다. */
export const passwordRules = [
  { id: "length", label: "8~64자", test: (v: string) => v.length >= 8 && v.length <= 64 },
  { id: "letter", label: "영문 포함", test: (v: string) => /[A-Za-z]/.test(v) },
  { id: "number", label: "숫자 포함", test: (v: string) => /\d/.test(v) },
  { id: "space", label: "공백 없음", test: (v: string) => v.length > 0 && !/\s/.test(v) },
] as const;

export const passwordSchema = z
  .string()
  .refine((v) => passwordRules.every((r) => r.test(v)), "비밀번호 규칙을 모두 만족해야 합니다.");

export const signupSchema = z
  .object({
    username: usernameSchema,
    nickname: z.string().trim().min(2, "닉네임은 2자 이상이어야 합니다.").max(20, "닉네임은 20자 이하여야 합니다."),
    password: passwordSchema,
    passwordConfirm: z.string(),
  })
  .refine((d) => d.password === d.passwordConfirm, {
    message: "비밀번호가 일치하지 않습니다.",
    path: ["passwordConfirm"],
  });

export const loginSchema = z.object({
  username: z.string().trim().min(1, "아이디를 입력하세요."),
  password: z.string().min(1, "비밀번호를 입력하세요."),
});

export const postSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력하세요.").max(100, "제목은 100자 이하여야 합니다."),
  content: z.string().max(200_000, "본문이 너무 깁니다."),
});
export const commentSchema = z.object({
  content: z.string().trim().min(1, "댓글 내용을 입력하세요.").max(1000, "댓글은 1000자 이하여야 합니다."),
});
