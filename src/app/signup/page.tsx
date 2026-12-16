import Link from "next/link";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/signup-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "회원가입 | GTEC 게시판" };

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <div className="mx-auto max-w-[480px]">
      <Card className="border-t-[3px] border-t-primary">
        <CardHeader>
          <CardTitle>회원가입</CardTitle>
          <CardDescription>아이디 중복 확인과 비밀번호 확인을 마치면 가입할 수 있습니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <SignupForm />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            이미 계정이 있나요?{" "}
            <Link href="/login" className="font-medium text-ink underline underline-offset-4">로그인</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
