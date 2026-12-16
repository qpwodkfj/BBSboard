"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import type { PostFormState } from "@/app/actions/posts";
import { RichTextEditor } from "@/components/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  action: (prev: PostFormState, formData: FormData) => Promise<PostFormState>;
  defaultTitle?: string;
  defaultContent?: string;
  submitLabel: string;
  cancelHref: string;
};

export function PostForm({ action, defaultTitle = "", defaultContent = "", submitLabel, cancelHref }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">제목</Label>
        <Input
          id="title"
          name="title"
          defaultValue={defaultTitle}
          maxLength={100}
          placeholder="제목을 입력하세요"
          aria-invalid={!!state.fieldErrors?.title}
          className="h-12 text-[17px]"
        />
        {state.fieldErrors?.title && <p className="text-sm text-destructive">{state.fieldErrors.title}</p>}
      </div>

      <div className="space-y-2">
        <Label>본문</Label>
        <RichTextEditor name="content" defaultValue={defaultContent} invalid={!!state.fieldErrors?.content} />
        {state.fieldErrors?.content && <p className="text-sm text-destructive">{state.fieldErrors.content}</p>}
      </div>

      {state.error && <p className="bg-destructive/10 p-3 text-sm text-destructive">{state.error}</p>}

      <div className="flex justify-center gap-2 border-t pt-6">
        <Button asChild variant="outline" size="lg">
          <Link href={cancelHref}>취소</Link>
        </Button>
        <Button type="submit" variant="dark" size="lg" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
