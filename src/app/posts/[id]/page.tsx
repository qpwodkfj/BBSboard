import { asc, eq } from "drizzle-orm";
import { List, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Comments } from "@/components/comments";
import { DeletePostButton } from "@/components/delete-post-button";
import { ViewCounter } from "@/components/view-counter";
import { Button } from "@/components/ui/button";
import { db } from "@/db";
import { comments, posts, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { sanitizePostHtml } from "@/lib/sanitize";
import { formatDate } from "@/lib/utils";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();

  const [post] = await db
    .select({
      id: posts.id,
      title: posts.title,
      content: posts.content,
      views: posts.views,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      authorId: posts.authorId,
      nickname: users.nickname,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(eq(posts.id, id))
    .limit(1);
  if (!post) notFound();

  const commentRows = await db
    .select({
      id: comments.id,
      content: comments.content,
      authorId: comments.authorId,
      createdAt: comments.createdAt,
      updatedAt: comments.updatedAt,
      nickname: users.nickname,
    })
    .from(comments)
    .innerJoin(users, eq(comments.authorId, users.id))
    .where(eq(comments.postId, id))
    .orderBy(asc(comments.id));

  const user = await getCurrentUser();
  const isAuthor = user?.id === post.authorId;
  const edited = post.updatedAt.getTime() - post.createdAt.getTime() > 1000;

  return (
    <article>
      <ViewCounter postId={post.id} />
      <header className="border-t-2 border-ink border-b bg-muted px-5 py-6">
        <h1 className="text-[28px] font-bold leading-snug tracking-[-1px]">{post.title}</h1>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-muted-foreground">
          <span>작성자 <strong className="font-medium text-ink">{post.nickname}</strong></span>
          <span>작성일 {formatDate(post.createdAt, true)}</span>
          {edited && <span>수정일 {formatDate(post.updatedAt, true)}</span>}
          <span>조회 {post.views}</span>
        </div>
      </header>

      {/* 저장 때 정제했지만, 표시할 때도 한 번 더 정제합니다. */}
      <div
        className="prose-board min-h-[200px] border-b px-5 py-10 text-base"
        dangerouslySetInnerHTML={{ __html: sanitizePostHtml(post.content) }}
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="outline" size="sm"><Link href="/"><List />목록</Link></Button>
        {isAuthor && (
          <div className="flex gap-2">
            <Button asChild size="sm"><Link href={`/posts/${post.id}/edit`}><Pencil />수정</Link></Button>
            <DeletePostButton postId={post.id} />
          </div>
        )}
      </div>

      <Comments postId={post.id} items={commentRows} currentUserId={user?.id ?? null} />
    </article>
  );
}
