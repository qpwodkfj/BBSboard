import { createPost } from "@/app/actions/posts";
import { PostForm } from "@/components/post-form";
import { SectionTitle } from "@/components/section-title";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "글쓰기 | GTEC 게시판" };

export default async function NewPostPage() {
  await requireUser("/posts/new");
  return (
    <div>
      <SectionTitle en="Write" ko="새 게시글을 작성합니다." />
      <PostForm action={createPost} submitLabel="등록" cancelHref="/" />
    </div>
  );
}
