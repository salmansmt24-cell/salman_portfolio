import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { isPrivateVaultUnlocked, setPrivateVaultUnlocked } from "@/lib/private-vault";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function database() {
  if (!process.env.DATABASE_URL) throw new Error("Database unavailable.");
  return neon(process.env.DATABASE_URL);
}

export async function GET() {
  if (!(await isPrivateVaultUnlocked())) {
    return NextResponse.json({ error: "Password required." }, { status: 401 });
  }
  try {
    const sql = database();
    const rows = await sql`
      SELECT id, title, category, body, created_at, updated_at
      FROM cms_private_templates
      ORDER BY category ASC, title ASC
    `;
    return NextResponse.json({ ok: true, items: rows });
  } catch (error) {
    console.error("Private template gallery read failed", error);
    return NextResponse.json({ error: "Could not load templates." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return NextResponse.json({ error: "Request rejected." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Request rejected." }, { status: 403 });
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const password = (body as { password?: unknown })?.password;
  if (typeof password !== "string" || password.length < 1 || password.length > 256) {
    return NextResponse.json({ error: "Enter your vault password." }, { status: 400 });
  }

  try {
    const sql = database();
    const rows = await sql`
      SELECT setting_value
      FROM cms_private_settings
      WHERE setting_key = 'password_hash'
      LIMIT 1
    `;
    const hash = String(rows[0]?.setting_value || "");
    if (!hash) {
      return NextResponse.json({ error: "The vault has not been configured by the administrator yet." }, { status: 503 });
    }
    if (!(await bcrypt.compare(password, hash))) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 403 });
    }
    await setPrivateVaultUnlocked(true);
    return NextResponse.json({ ok: true, unlocked: true });
  } catch (error) {
    console.error("Private template unlock failed", error);
    return NextResponse.json({ error: "Could not unlock the template gallery." }, { status: 500 });
  }
}

export async function DELETE() {
  await setPrivateVaultUnlocked(false);
  return NextResponse.json({ ok: true, unlocked: false });
}
