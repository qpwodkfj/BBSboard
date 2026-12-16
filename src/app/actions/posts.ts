"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { comments, posts } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { hasMeaningfulContent, sanitizePostHtml } from "@/lib/sanitize";
import { commentSchema, postSchema } from "@/lib/validation";

export type PostFormState = { error?: string; fieldErrors?: { title?: string; content?: string } };

function parsePost(formData: FormData): { data?: { title: string; content: string }; state?: PostFormState } {
  const parsed = postSchema.safeParse({ title: formData.get("title"), content: formData.get("content") ?? "" });
  if (!parsed.success) {
    const fieldErrors: PostFormState["fieldErrors"] = {};
    for (const i of parsed.error.issues) {
      const k = i.path[0] as "title" | "content";
      fieldErrors[k] ??= i.message;
    }
    return { state: { fieldErrors } };
  }
  const content = sanitizePostHtml(parsed.data.content);
  if (!hasMeaningfulContent(content)) return { state: { fieldErrors: { content: "본문을 입력하세요." } } };
  return { data: { title: parsed.data.title, content } };
}

// ───────── 게시글 ─────────

export async function createPost(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "로그인이 필요합니다." };

  const { data, state } = parsePost(formData);
  if (!data) return state!;

  const [row] = await db
    .insert(posts)
    .values({ ...data, authorId: user.id })
    .returning({ id: posts.id });

  revalidatePath("/");
  redirect(`/posts/${row.id}`);
}

export async function updatePost(postId: number, _prev: PostFormState, formData: FormData): Promise<PostFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "로그인이 필요합니다." };

  const { data, state } = parsePost(formData);
  if (!data) return state!;

  // WHERE 에 작성자 조건을 넣어 본인 글만 수정되게 합니다.
  const result = await db
    .update(posts)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(posts.id, postId), eq(posts.authorId, user.id)))
    .returning({ id: posts.id });
  if (result.length === 0) return { error: "수정 권한이 없거나 글이 존재하지 않습니다." };

  revalidatePath("/");
  revalidatePath(`/posts/${postId}`);
  redirect(`/posts/${postId}`);
}

export async function deletePost(postId: number) {
  const user = await getCurrentUser();
  if (!user) return { error: "로그인이 필요합니다." };

  const result = await db
    .delete(posts)
    .where(and(eq(posts.id, postId), eq(posts.authorId, user.id)))
    .returning({ id: posts.id });
  if (result.length === 0) return { error: "삭제 권한이 없거나 글이 존재하지 않습니다." };

  revalidatePath("/");
  redirect("/?deleted=1");
}

// ───────── 댓글 ─────────

export type CommentResult = { ok: boolean; error?: string };

export async function addComment(postId: number, content: string): Promise<CommentResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = commentSchema.safeParse({ content });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const [post] = await db.select({ id: posts.id }).from(posts).where(eq(posts.id, postId)).limit(1);
  if (!post) return { ok: false, error: "게시글이 존재하지 않습니다." };

  await db.insert(comments).values({ postId, authorId: user.id, content: parsed.data.content });
  revalidatePath(`/posts/${postId}`);
  revalidatePath("/");
  return { ok: true };
}

export async function updateComment(commentId: number, content: string): Promise<CommentResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const parsed = commentSchema.safeParse({ content });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const [row] = await db
    .update(comments)
    .set({ content: parsed.data.content, updatedAt: new Date() })
    .where(and(eq(comments.id, commentId), eq(comments.authorId, user.id)))
    .returning({ postId: comments.postId });
  if (!row) return { ok: false, error: "수정 권한이 없습니다." };

  revalidatePath(`/posts/${row.postId}`);
  return { ok: true };
}

export async function deleteComment(commentId: number): Promise<CommentResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };

  const [row] = await db
    .delete(comments)
    .where(and(eq(comments.id, commentId), eq(comments.authorId, user.id)))
    .returning({ postId: comments.postId });
  if (!row) return { ok: false, error: "삭제 권한이 없습니다." };

  revalidatePath(`/posts/${row.postId}`);
  revalidatePath("/");
  return { ok: true };
}

// ───────── 조회수 ─────────

export async function incrementViews(postId: number) {
  if (!Number.isInteger(postId) || postId < 1) return;
  await db.update(posts).set({ views: sql`${posts.views} + 1` }).where(eq(posts.id, postId));
}
