import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1 || !process.env.DATABASE_URL) return new NextResponse("Not found", { status: 404 });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql\`SELECT mime_type,data_base64 FROM cms_media_assets WHERE id=\${id} LIMIT 1\`;
    if (!rows.length) return new NextResponse("Not found", { status: 404 });
    const mime = String(rows[0].mime_type || "");
    if (!["image/jpeg","image/png","image/webp"].includes(mime)) return new NextResponse("Unsupported media", { status: 415 });
    const bytes = Buffer.from(String(rows[0].data_base64 || ""), "base64");
    return new NextResponse(bytes, { headers: { "content-type": mime, "content-length": String(bytes.length), "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
  } catch (error) {
    console.error("Public media read failed", error);
    return new NextResponse("Media unavailable", { status: 500 });
  }
}
