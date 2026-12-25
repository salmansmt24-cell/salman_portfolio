import {NextRequest,NextResponse} from "next/server";
import {neon} from "@neondatabase/serverless";
import {getAdminSession} from "@/lib/admin-auth";
import defaults from "@/public/defaults.json";
export const runtime="nodejs";export const dynamic="force-dynamic";
const allowed=new Map(defaults.map((f:any)=>[f.key,f]));
export async function POST(req:NextRequest){
 if(!(await getAdminSession()))return NextResponse.json({error:"Unauthorized"},{status:401});
 const origin=req.headers.get("origin"),host=req.headers.get("host");
 if(origin&&host){try{if(new URL(origin).host!==host)return NextResponse.json({error:"Request rejected"},{status:403});}catch{return NextResponse.json({error:"Request rejected"},{status:403});}}
 let body:any;try{body=await req.json()}catch{return NextResponse.json({error:"Invalid JSON"},{status:400});}
 const key=typeof body.key==="string"?body.key:"",value=typeof body.value==="string"?body.value:"";
 const field=allowed.get(key);if(!field)return NextResponse.json({error:"Unknown content field"},{status:400});
 if(value.length>20000)return NextResponse.json({error:"Content is too long"},{status:400});
 if(field.type==="url"&&value){try{const u=new URL(value);if(!["http:","https:","mailto:"].includes(u.protocol))throw new Error();}catch{return NextResponse.json({error:"Enter a valid URL"},{status:400});}}
 if(field.type==="image"&&value&&(!new RegExp("^(assets/images/|uploads/)[a-zA-Z0-9_./-]+$").test(value)||value.includes("..")))return NextResponse.json({error:"Invalid image path"},{status:400});
 if(!process.env.DATABASE_URL)return NextResponse.json({error:"Database is not configured"},{status:503});
 try{const sql=neon(process.env.DATABASE_URL);await sql`INSERT INTO cms_content(content_key,content_value,updated_at) VALUES(${key},${value},NOW()) ON CONFLICT(content_key) DO UPDATE SET content_value=EXCLUDED.content_value,updated_at=NOW()`;return NextResponse.json({ok:true});}
 catch(e){console.error("Admin content save failed",e);return NextResponse.json({error:"Could not save content"},{status:500});}
}