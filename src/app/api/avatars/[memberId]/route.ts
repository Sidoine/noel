import { eq } from "drizzle-orm";
import { db } from "@/db";
import { members } from "@/db/schema";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ memberId: string }> },
) {
  const { memberId } = await params;
  if (!UUID_RE.test(memberId)) {
    return new Response("Not found", { status: 404 });
  }

  const rows = await db
    .select({ avatarData: members.avatarData })
    .from(members)
    .where(eq(members.id, memberId))
    .limit(1);

  const dataUrl = rows[0]?.avatarData;
  const match = dataUrl?.match(
    /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/,
  );

  if (!match) {
    return new Response("Not found", { status: 404 });
  }

  const [, mime, base64] = match;
  const bytes = Buffer.from(base64, "base64");

  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": mime,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, max-age=0, must-revalidate",
    },
  });
}
