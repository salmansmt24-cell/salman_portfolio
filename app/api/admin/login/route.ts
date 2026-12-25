import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin, createAdminToken, setAdminCookie } from "@/lib/admin-auth";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const origin=request.headers.get("origin"), host=request.headers.get("host");
  if(origin&&host){try{if(new URL(origin).host!==host)return NextResponse.json({error:"Request rejected."},{status:403});}catch{return NextResponse.json({error:"Request rejected."},{status:403});}}
  let body:{username?:string;password?:string};
  try{body=await request.json();}catch{return NextResponse.json({error:"Invalid request."},{status:400});}
  const username=String(body.username??"").trim().slice(0,100),password=String(body.password??"");
  if(!username||!password||password.length>1024)return NextResponse.json({error:"Username and password are required."},{status:400});
  try{
    const valid=await authenticateAdmin(username,password);
    if(!valid)return NextResponse.json({error:"Invalid username or password."},{status:401});
    await setAdminCookie(createAdminToken(username));
    return NextResponse.json({ok:true});
  }catch(error){console.error("Admin login failed:",error);return NextResponse.json({error:"Admin login is temporarily unavailable. Check the production database and admin session configuration."},{status:503});}
}