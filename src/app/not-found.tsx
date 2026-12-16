import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="text-[70px] font-bold leading-none tracking-[-0.5px] text-primary">404</p>
      <p className="mt-4 text-lg">요청하신 페이지를 찾을 수 없습니다.</p>
      <Button asChild className="mt-8"><Link href="/">목록으로</Link></Button>
    </div>
  );
}
