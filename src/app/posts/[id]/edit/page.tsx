import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { updatePost } from "@/app/actions/posts";
import { PostForm } from "@/components/post-form";
import { SectionTitle } from "@/components/section-title";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "글 수정 | GTEC 게시판" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const user = await requireUser(`/posts/${id}/edit`);
  const [post] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!post) notFound();
  if (post.authorId !== user.id) redirect(`/posts/${id}`); // 작성자만 수정 가능

  return (
    <div>
      <SectionTitle en="Edit" ko="게시글을 수정합니다." />
      <PostForm
        action={updatePost.bind(null, id)}
        defaultTitle={post.title}
        defaultContent={post.content}
        submitLabel="수정 완료"
        cancelHref={`/posts/${id}`}
      />
    </div>
  );
}
