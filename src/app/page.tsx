import { count, desc, eq, sql } from "drizzle-orm";
import { MessageSquare, PenLine, Search } from "lucide-react";
import Link from "next/link";
import { Pagination } from "@/components/pagination";
import { SectionTitle } from "@/components/section-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/db";
import { comments, posts, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; deleted?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const user = await getCurrentUser();

  // LIKE 특수문자(%, _)는 이스케이프해서 검색어 그대로 찾습니다.
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const whereSql = q ? sql`${posts.title} ILIKE ${pattern} ESCAPE '\\'` : undefined;

  const [{ n: total }] = await db.select({ n: count() }).from(posts).where(whereSql);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(sp.page) || 1), totalPages);

  const commentCounts = db
    .select({ postId: comments.postId, n: count().as("n") })
    .from(comments)
    .groupBy(comments.postId)
    .as("cc");

  const rows = await db
    .select({
      id: posts.id,
      title: posts.title,
      views: posts.views,
      createdAt: posts.createdAt,
      nickname: users.nickname,
      commentCount: sql<number>`coalesce(${commentCounts.n}, 0)::int`.mapWith(Number),
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .leftJoin(commentCounts, eq(commentCounts.postId, posts.id))
    .where(whereSql)
    .orderBy(desc(posts.id))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return (
    <div>
      <SectionTitle en="Notice" ko="자유롭게 글을 남기고 의견을 나누는 게시판입니다.">
        <form className="flex w-full gap-0 sm:w-auto" role="search">
          <Input name="q" defaultValue={q} placeholder="제목 검색" className="sm:w-64" aria-label="제목 검색" />
          <Button type="submit" variant="dark" className="h-10 px-4" aria-label="검색"><Search /></Button>
        </form>
      </SectionTitle>

      {sp.deleted && <p className="mb-4 border-l-[3px] border-primary bg-muted px-4 py-3 text-[15px]">게시글이 삭제되었습니다.</p>}

      <div className="mb-3 flex items-center justify-between text-[15px]">
        <p className="text-muted-foreground">
          {q && <><strong className="text-ink">&lsquo;{q}&rsquo;</strong> 검색 결과 · </>}
          전체 <strong className="text-orange-brand">{total}</strong>건
        </p>
        {user && (
          <Button asChild size="sm"><Link href="/posts/new"><PenLine />글쓰기</Link></Button>
        )}
      </div>

      <table className="w-full border-t-2 border-ink text-[15px]">
        <thead className="hidden border-b bg-muted sm:table-header-group">
          <tr className="text-center font-medium">
            <th className="w-20 py-3 font-medium">번호</th>
            <th className="py-3 font-medium">제목</th>
            <th className="w-32 py-3 font-medium">작성자</th>
            <th className="w-32 py-3 font-medium">작성일</th>
            <th className="w-20 py-3 font-medium">조회</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={5} className="border-b py-20 text-center text-muted-foreground">
                {q ? "검색 결과가 없습니다." : "등록된 게시글이 없습니다. 첫 글을 작성해 보세요."}
              </td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr key={r.id} className="flex flex-wrap border-b px-1 py-3 transition-colors duration-200 hover:bg-muted sm:table-row sm:p-0">
                <td className="hidden py-4 text-center text-muted-foreground sm:table-cell">
                  {total - (page - 1) * PAGE_SIZE - i}
                </td>
                <td className="w-full sm:w-auto sm:px-4 sm:py-4">
                  <Link href={`/posts/${r.id}`} className="group inline-flex items-center gap-2">
                    <span className="line-clamp-1 group-hover:text-primary-text group-hover:underline">{r.title}</span>
                    {r.commentCount > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-[13px] font-medium text-orange-brand">
                        <MessageSquare className="size-3" />{r.commentCount}
                      </span>
                    )}
                  </Link>
                </td>
                <td className="text-[13px] text-muted-foreground after:mx-2 after:content-['|'] sm:table-cell sm:py-4 sm:text-center sm:text-[15px] sm:after:content-none">{r.nickname}</td>
                <td className="text-[13px] text-muted-foreground after:mx-2 after:content-['|'] sm:table-cell sm:py-4 sm:text-center sm:text-[15px] sm:after:content-none">{formatDate(r.createdAt)}</td>
                <td className="text-[13px] text-muted-foreground sm:table-cell sm:py-4 sm:text-center sm:text-[15px]">
                  <span className="sm:hidden">조회 </span>{r.views}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <Pagination page={page} totalPages={totalPages} q={q || undefined} />
    </div>
  );
}
