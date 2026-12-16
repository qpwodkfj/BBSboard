"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { login, type FormState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({ next, defaultUsername }: { next?: string; defaultUsername?: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(login, {});

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next ?? "/"} />
      <div className="space-y-2">
        <Label htmlFor="username">아이디</Label>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          defaultValue={state.values?.username ?? defaultUsername ?? ""}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">비밀번호</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {state.error && <p className="bg-destructive/10 p-3 text-sm text-destructive">{state.error}</p>}
      <Button type="submit" variant="dark" className="w-full" size="lg" disabled={pending}>
        {pending && <Loader2 className="animate-spin" />}
        로그인
      </Button>
    </form>
  );
}
