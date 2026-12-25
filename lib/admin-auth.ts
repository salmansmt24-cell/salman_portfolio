import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";

const COOKIE = "js_admin_session";
const TTL = 60 * 60 * 12;

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("ADMIN_SESSION_SECRET is not configured securely.");
  return value;
}
function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}
export function createAdminToken(username: string) {
  const payload = Buffer.from(JSON.stringify({ sub: username, exp: Math.floor(Date.now()/1000) + TTL })).toString("base64url");
  return payload + "." + sign(payload);
}
export function verifyAdminToken(token?: string) {
  if (!token) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {sub?:string;exp?:number};
    if (!data.sub || !data.exp || data.exp < Math.floor(Date.now()/1000)) return null;
    return { username: data.sub };
  } catch { return null; }
}
export async function getAdminSession() {
  const jar = await cookies();
  return verifyAdminToken(jar.get(COOKIE)?.value);
}
export async function authenticateAdmin(username: string, password: string) {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`SELECT username,password_hash FROM cms_admins WHERE LOWER(TRIM(username))=LOWER(${username}) LIMIT 1`;
  const row = rows[0];
  if (!row?.password_hash) return false;
  return bcrypt.compare(password, String(row.password_hash).replace(/^\\$2y\\$/, "$2b$"));
}
export async function setAdminCookie(token: string) {
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly:true, secure:process.env.NODE_ENV==="production", sameSite:"lax", path:"/", maxAge:TTL });
}
export async function clearAdminCookie() {
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly:true, secure:process.env.NODE_ENV==="production", sameSite:"lax", path:"/", maxAge:0 });
}