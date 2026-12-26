import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { getAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODULES = new Set(["services", "portfolio", "testimonials", "faq", "skills", "experience", "education"]);
type ItemInput = {
  module?: unknown; title?: unknown; description?: unknown; subtitle?: unknown;
  image_path?: unknown; link_url?: unknown; sort_order?: unknown; is_published?: unknown; start_date?: unknown; end_date?: unknown; company_name?: unknown; responsibilities?: unknown;
};

function validModule(value: unknown): value is string {
  return typeof value === "string" && MODULES.has(value);
}
function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return v.length <= max ? v : null;
}
function normalizeMonth(value: string): string | null {
 const raw=value.trim(); if(!raw)return "";
 let match=raw.match(/^(\\d{4})-(\\d{1,2})(?:-\\d{1,2})?$/);
 if(match){const month=Number(match[2]);return month>=1&&month<=12?match[1]+"-"+String(month).padStart(2,"0"):null;}
 match=raw.match(/^([A-Za-z]{3,9})[\\s,.-]+(\\d{4})$/);
 if(match){const month=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"].indexOf(match[1].slice(0,3).toUpperCase())+1;return month?match[2]+"-"+String(month).padStart(2,"0"):null;}
 return null;
}
function validUrl(value: string): boolean {
  if (!value) return true;
  try { const u = new URL(value); return ["http:", "https:", "mailto:"].includes(u.protocol); }
  catch { return false; }
}
function db() {
  if (!process.env.DATABASE_URL) throw new Error("Database is not configured");
  return neon(process.env.DATABASE_URL);
}
async function authorized(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return false;
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try { if (new URL(origin).host !== host) return false; }
    catch { return false; }
  }
  return true;
}
function parseItem(body: ItemInput) {
  const module = body.module;
  const title = cleanText(body.title, 255);
  const description = typeof body.description === "string" ? body.description.trim() : null;
  const subtitle = cleanText(body.subtitle ?? "", 255);
  const image_path = cleanText(body.image_path ?? "", 500);
  const link_url = cleanText(body.link_url ?? "", 500);
  const sort_order = Number(body.sort_order ?? 0);
  const is_published = body.is_published === undefined ? true : body.is_published;
  const rawStart = cleanText(body.start_date ?? "", 40), rawEnd = cleanText(body.end_date ?? "", 40), company_name = cleanText(body.company_name ?? "", 255);
  const start_date = rawStart===null?null:normalizeMonth(rawStart), end_date = rawEnd===null?null:normalizeMonth(rawEnd);
  const responsibilities = Array.isArray(body.responsibilities) ? body.responsibilities.map(v=>typeof v==="string"?v.trim():"").filter(Boolean).slice(0,40) : [];
  if(start_date===null||end_date===null||company_name===null||responsibilities.some(v=>v.length>1000)) return {error:"Dates must use a valid month and year (for example OCT 2019). Experience fields are invalid or too long."} as const;
  if (!validModule(module)) return { error: "Choose a valid collection." } as const;
  if (!title) return { error: "Title is required and must be under 255 characters." } as const;
  if (description === null || description.length > 20000) return { error: "Description is required and must be under 20,000 characters." } as const;
  if (subtitle === null || image_path === null || link_url === null) return { error: "One of the fields is too long." } as const;
  if (!validUrl(link_url)) return { error: "Link must be a valid http, https or mailto URL." } as const;
  if (image_path && (!/^(assets\/images\/|uploads\/|api\/media\/)[a-zA-Z0-9_./-]+$/.test(image_path) || image_path.includes(".."))) return { error: "Image path must be inside assets/images or uploads." } as const;
  if (!Number.isInteger(sort_order) || sort_order < 0 || sort_order > 100000) return { error: "Sort order must be a number from 0 to 100000." } as const;
  if (typeof is_published !== "boolean") return { error: "Publish status is invalid." } as const;
  return { value: { module, title, description, subtitle, image_path, link_url, sort_order, is_published, start_date, end_date, company_name, responsibilities } } as const;
}

export async function POST(request: NextRequest) {
  if (!(await authorized(request))) return NextResponse.json({ error: "Unauthorized or request rejected" }, { status: 403 });
  let body: ItemInput;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = parseItem(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    const sql = db();
    await sql`ALTER TABLE cms_items ADD COLUMN IF NOT EXISTS start_date TEXT, ADD COLUMN IF NOT EXISTS end_date TEXT, ADD COLUMN IF NOT EXISTS company_name TEXT, ADD COLUMN IF NOT EXISTS responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb`;
    const rows = await sql`INSERT INTO cms_items (module,title,description,subtitle,image_path,link_url,sort_order,is_published,start_date,end_date,company_name,responsibilities)
      VALUES (${parsed.value.module},${parsed.value.title},${parsed.value.description},${parsed.value.subtitle},${parsed.value.image_path},${parsed.value.link_url},${parsed.value.sort_order},${parsed.value.is_published},${parsed.value.start_date},${parsed.value.end_date},${parsed.value.company_name},${JSON.stringify(parsed.value.responsibilities)}::jsonb)
      RETURNING id,module,title,description,subtitle,image_path,link_url,sort_order,is_published,created_at,start_date,end_date,company_name,responsibilities`;
    return NextResponse.json({ ok: true, item: rows[0] });
  } catch (error) { console.error("Collection create failed", error); return NextResponse.json({ error: "Could not create item." }, { status: 500 }); }
}

export async function PUT(request: NextRequest) {
  if (!(await authorized(request))) return NextResponse.json({ error: "Unauthorized or request rejected" }, { status: 403 });
  let body: ItemInput & { id?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const id = Number(body.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Invalid item ID." }, { status: 400 });
  const parsed = parseItem(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    const sql = db();
    await sql`ALTER TABLE cms_items ADD COLUMN IF NOT EXISTS start_date TEXT, ADD COLUMN IF NOT EXISTS end_date TEXT, ADD COLUMN IF NOT EXISTS company_name TEXT, ADD COLUMN IF NOT EXISTS responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb`;
    const rows = await sql`UPDATE cms_items SET title=${parsed.value.title},description=${parsed.value.description},subtitle=${parsed.value.subtitle},image_path=${parsed.value.image_path},link_url=${parsed.value.link_url},sort_order=${parsed.value.sort_order},is_published=${parsed.value.is_published},module=${parsed.value.module},start_date=${parsed.value.start_date},end_date=${parsed.value.end_date},company_name=${parsed.value.company_name},responsibilities=${JSON.stringify(parsed.value.responsibilities)}::jsonb WHERE id=${id} RETURNING id,module,title,description,subtitle,image_path,link_url,sort_order,is_published,created_at,start_date,end_date,company_name,responsibilities`;
    if (!rows.length) return NextResponse.json({ error: "Item not found." }, { status: 404 });
    return NextResponse.json({ ok: true, item: rows[0] });
  } catch (error) { console.error("Collection update failed", error); return NextResponse.json({ error: "Could not update item." }, { status: 500 }); }
}

export async function DELETE(request: NextRequest) {
  if (!(await authorized(request))) return NextResponse.json({ error: "Unauthorized or request rejected" }, { status: 403 });
  let body: { id?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const id = Number(body.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ error: "Invalid item ID." }, { status: 400 });
  try {
    const sql = db();
    const rows = await sql`DELETE FROM cms_items WHERE id=${id} RETURNING id`;
    if (!rows.length) return NextResponse.json({ error: "Item not found." }, { status: 404 });
    return NextResponse.json({ ok: true, id });
  } catch (error) { console.error("Collection delete failed", error); return NextResponse.json({ error: "Could not delete item." }, { status: 500 }); }
}
