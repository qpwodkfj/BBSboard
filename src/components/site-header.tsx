import { LogOut, PenLine, UserPlus } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-[80px] max-w-[1200px] items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-9 place-items-center bg-primary text-lg font-bold text-white">G</span>
          <span className="text-[22px] font-bold tracking-[-1px] text-ink">
            GTEC <span className="font-medium text-primary-text">게시판</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-[15px] text-muted-foreground sm:inline">
                <strong className="font-medium text-ink">{user.nickname}</strong>님
              </span>
              <Button asChild size="sm">
                <Link href="/posts/new"><PenLine />글쓰기</Link>
              </Button>
              <form action={logout}>
                <Button type="submit" size="sm" variant="outline"><LogOut />로그아웃</Button>
              </form>
            </>
          ) : (
            <>
              <Button asChild size="sm" variant="outline">
                <Link href="/login">로그인</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/signup"><UserPlus />회원가입</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
      {/* GNB 3px 그린 인디케이터 */}
      <div className="h-[3px] bg-primary" />
    </header>
  );
}
