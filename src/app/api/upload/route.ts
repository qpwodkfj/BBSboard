import { NextResponse } from "next/server";
import { db } from "@/db";
import { images } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

// Vercel 함수 요청 본문 한도(4.5MB) 안에 들어오도록 4MB 로 제한합니다.
const MAX_BYTES = 4 * 1024 * 1024;
const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
};

/** 실제 파일 내용(매직 넘버)으로 이미지 형식을 한 번 더 확인합니다. */
function sniff(buf: Buffer): string | null {
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "파일이 없습니다." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "이미지는 4MB 이하만 올릴 수 있습니다." }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) return NextResponse.json({ error: "PNG, JPG, GIF, WEBP 이미지만 올릴 수 있습니다." }, { status: 400 });

  const [row] = await db
    .insert(images)
    .values({ uploaderId: user.id, contentType: type, data: buf })
    .returning({ id: images.id });

  return NextResponse.json({ url: `/uploads/${row.id}.${EXT[type]}` });
}
