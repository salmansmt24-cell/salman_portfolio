import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!Number.isSafeInteger(id) || id < 1) {
    return NextResponse.json({ error: "Invalid media ID." }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Media storage is unavailable." }, { status: 503 });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`
      SELECT mime_type, data_base64
      FROM cms_media_assets
      WHERE id = ${id}
      LIMIT 1
    `;

    if (!rows.length) {
      return NextResponse.json({ error: "Image not found." }, { status: 404 });
    }

    const mime = String(rows[0].mime_type || "");
    if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
      return NextResponse.json({ error: "Unsupported media type." }, { status: 415 });
    }

    const bytes = new Uint8Array(Buffer.from(String(rows[0].data_base64 || ""), "base64"));
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Media image delivery failed", error);
    return NextResponse.json({ error: "Could not load image." }, { status: 500 });
  }
}
