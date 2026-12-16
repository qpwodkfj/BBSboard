import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "로그인 | GTEC 게시판" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; registered?: string; username?: string }>;
}) {
  const sp = await searchParams;
  if (await getCurrentUser()) redirect(sp.next?.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/");

  return (
    <div className="mx-auto max-w-[480px]">
      {sp.registered && (
        <p className="mb-4 border-l-[3px] border-primary bg-muted px-4 py-3 text-[15px]">
          회원가입이 완료되었습니다. 로그인해 주세요.
        </p>
      )}
      <Card className="border-t-[3px] border-t-primary">
        <CardHeader>
          <CardTitle>로그인</CardTitle>
          <CardDescription>아이디와 비밀번호를 입력하세요.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm next={sp.next} defaultUsername={sp.username} />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            계정이 없나요?{" "}
            <Link href="/signup" className="font-medium text-ink underline underline-offset-4">회원가입</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
