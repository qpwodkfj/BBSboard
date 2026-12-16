"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { addComment, deleteComment, updateComment } from "@/app/actions/posts";
import { Button } from "@/components/ui/button";
import { cn, formatDate } from "@/lib/utils";

export type CommentItem = {
  id: number;
  content: string;
  nickname: string;
  authorId: number;
  createdAt: Date;
  updatedAt: Date;
};

const MAX = 1000;
const textareaCls =
  "block w-full resize-y border border-input bg-white px-3 py-2 text-[15px] leading-relaxed placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary";

export function Comments({
  postId, items, currentUserId,
}: { postId: number; items: CommentItem[]; currentUserId: number | null }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-[22px] font-bold tracking-[-1px]">
        댓글 <span className="text-orange-brand">{items.length}</span>
      </h2>

      <ul className="border-t-2 border-ink">
        {items.length === 0 && (
          <li className="border-b py-10 text-center text-muted-foreground">첫 댓글을 남겨보세요.</li>
        )}
        {items.map((c) => (
          <CommentRow key={c.id} item={c} mine={c.authorId === currentUserId} />
        ))}
      </ul>

      {currentUserId ? (
        <NewComment postId={postId} />
      ) : (
        <p className="mt-4 bg-muted px-4 py-5 text-center text-[15px] text-muted-foreground">
          댓글을 쓰려면{" "}
          <Link href={`/login?next=/posts/${postId}`} className="font-medium text-ink underline underline-offset-4">로그인</Link>
          하세요.
        </p>
      )}
    </section>
  );
}

function NewComment({ postId }: { postId: number }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const submit = () =>
    start(async () => {
      const res = await addComment(postId, text);
      if (res.ok) { setText(""); setError(undefined); } else setError(res.error);
    });

  return (
    <div className="mt-4 border bg-muted p-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, MAX))}
        rows={3}
        placeholder="댓글을 입력하세요"
        className={textareaCls}
        aria-label="댓글 입력"
      />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[13px] text-muted-foreground">{text.length} / {MAX}</span>
        <div className="flex items-center gap-3">
          {error && <span className="text-sm text-destructive">{error}</span>}
          <Button size="sm" variant="dark" onClick={submit} disabled={pending || !text.trim()}>
            {pending && <Loader2 className="animate-spin" />}등록
          </Button>
        </div>
      </div>
    </div>
  );
}

function CommentRow({ item, mine }: { item: CommentItem; mine: boolean }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.content);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const edited = item.updatedAt.getTime() - item.createdAt.getTime() > 1000;

  const save = () =>
    start(async () => {
      const res = await updateComment(item.id, text);
      if (res.ok) { setEditing(false); setError(undefined); } else setError(res.error);
    });

  const remove = () => {
    if (!window.confirm("댓글을 삭제할까요?")) return;
    start(async () => {
      const res = await deleteComment(item.id);
      if (!res.ok) setError(res.error);
    });
  };

  return (
    <li className={cn("border-b py-4", pending && "opacity-60")}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
        <strong className="text-[15px] font-medium text-ink">{item.nickname}</strong>
        <span className="text-muted-foreground">{formatDate(item.createdAt, true)}</span>
        {edited && <span className="text-muted-foreground">(수정됨)</span>}
        {mine && !editing && (
          <span className="ml-auto flex gap-3">
            <button type="button" className="text-muted-foreground hover:text-ink" onClick={() => setEditing(true)}>수정</button>
            <button type="button" className="text-muted-foreground hover:text-destructive" onClick={remove}>삭제</button>
          </span>
        )}
      </div>

      {editing ? (
        <div className="mt-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX))}
            rows={3}
            className={textareaCls}
            aria-label="댓글 수정"
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => { setEditing(false); setText(item.content); setError(undefined); }}>
              취소
            </Button>
            <Button size="sm" variant="dark" onClick={save} disabled={pending || !text.trim()}>
              {pending && <Loader2 className="animate-spin" />}저장
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-2 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{item.content}</p>
      )}
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </li>
  );
}
