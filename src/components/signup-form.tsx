"use client";

import { Check, Loader2, X } from "lucide-react";
import { useActionState, useState, useTransition } from "react";
import { checkUsername, signup, type FormState, type UsernameCheck } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { passwordRules } from "@/lib/validation";

export function SignupForm() {
  const [state, formAction, submitting] = useActionState<FormState, FormData>(signup, {});

  const [username, setUsername] = useState(state.values?.username ?? "");
  const [nickname, setNickname] = useState(state.values?.nickname ?? "");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  // 중복 확인 결과는 "확인한 그 아이디"에만 유효합니다. 아이디를 고치면 다시 확인해야 합니다.
  const [check, setCheck] = useState<(UsernameCheck & { for: string }) | null>(null);
  const [checking, startCheck] = useTransition();
  const usernameVerified = check?.ok === true && check.for === username;

  const ruleResults = passwordRules.map((r) => ({ ...r, ok: r.test(password) }));
  const passwordOk = ruleResults.every((r) => r.ok);
  const confirmOk = passwordConfirm.length > 0 && password === passwordConfirm;
  const nicknameOk = nickname.trim().length >= 2 && nickname.trim().length <= 20;

  const canSubmit = usernameVerified && nicknameOk && passwordOk && confirmOk && !submitting;

  const serverUsernameError = state.fieldErrors?.username;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {/* 아이디 + 중복 확인 */}
      <div className="space-y-2">
        <Label htmlFor="username">아이디</Label>
        <div className="flex gap-2">
          <Input
            id="username"
            name="username"
            autoComplete="username"
            placeholder="영문 소문자로 시작, 4~20자"
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            aria-invalid={!!serverUsernameError || (check?.for === username && !check.ok)}
          />
          <Button
            type="button"
            variant="default"
            className="shrink-0"
            disabled={!username || checking}
            onClick={() => startCheck(async () => setCheck({ ...(await checkUsername(username)), for: username }))}
          >
            {checking && <Loader2 className="animate-spin" />}
            중복 확인
          </Button>
        </div>
        {check && check.for === username ? (
          <p className={cn("text-sm", check.ok ? "text-success" : "text-destructive")}>{check.message}</p>
        ) : serverUsernameError ? (
          <p className="text-sm text-destructive">{serverUsernameError}</p>
        ) : (
          <p className="text-sm text-muted-foreground">아이디를 입력한 뒤 중복 확인을 눌러주세요.</p>
        )}
      </div>

      {/* 닉네임 */}
      <div className="space-y-2">
        <Label htmlFor="nickname">닉네임</Label>
        <Input
          id="nickname"
          name="nickname"
          placeholder="게시글에 표시될 이름 (2~20자)"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          aria-invalid={!!state.fieldErrors?.nickname}
        />
        {state.fieldErrors?.nickname && <p className="text-sm text-destructive">{state.fieldErrors.nickname}</p>}
      </div>

      {/* 비밀번호 + 규칙 체크리스트 */}
      <div className="space-y-2">
        <Label htmlFor="password">비밀번호</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!state.fieldErrors?.password}
        />
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {ruleResults.map((r) => (
            <li key={r.id} className={cn("flex items-center gap-1", r.ok ? "text-success" : "text-muted-foreground")}>
              {r.ok ? <Check className="size-3.5" /> : <X className="size-3.5" />}
              {r.label}
            </li>
          ))}
        </ul>
      </div>

      {/* 비밀번호 확인 */}
      <div className="space-y-2">
        <Label htmlFor="passwordConfirm">비밀번호 확인</Label>
        <Input
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          autoComplete="new-password"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          aria-invalid={passwordConfirm.length > 0 && !confirmOk}
        />
        {passwordConfirm.length > 0 && (
          <p className={cn("text-sm", confirmOk ? "text-success" : "text-destructive")}>
            {confirmOk ? "비밀번호가 일치합니다." : "비밀번호가 일치하지 않습니다."}
          </p>
        )}
      </div>

      {state.error && <p className="bg-destructive/10 p-3 text-sm text-destructive">{state.error}</p>}

      <Button type="submit" variant="dark" className="w-full" size="lg" disabled={!canSubmit}>
        {submitting && <Loader2 className="animate-spin" />}
        가입하기
      </Button>
      {!canSubmit && !submitting && (
        <p className="text-center text-xs text-muted-foreground">
          아이디 중복 확인, 비밀번호 규칙, 비밀번호 확인을 모두 통과하면 가입할 수 있습니다.
        </p>
      )}
    </form>
  );
}
