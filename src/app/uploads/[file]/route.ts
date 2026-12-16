import { eq } from "drizzle-orm";
import { db } from "@/db";
import { images } from "@/db/schema";

/** DB 에 저장된 이미지를 보여줍니다. 주소 형식: /uploads/<uuid>.<확장자> */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const m = /^([0-9a-f-]{36})\.(png|jpg|gif|webp)$/i.exec(file);
  if (!m) return new Response("Not found", { status: 404 });

  const [img] = await db
    .select({ data: images.data, contentType: images.contentType })
    .from(images)
    .where(eq(images.id, m[1].toLowerCase()))
    .limit(1);
  if (!img) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(img.data), {
    headers: {
      "Content-Type": img.contentType,
      // 이미지는 바뀌지 않으므로 브라우저·Vercel CDN 에 오래 캐시합니다.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
