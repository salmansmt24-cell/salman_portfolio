import { redirect } from "next/navigation";
import Link from "next/link";
import { neon } from "@neondatabase/serverless";
import { getAdminSession } from "@/lib/admin-auth";
import defaults from "@/public/defaults.json";
import ContentEditor from "./content-editor";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function AdminContentPage(){
 const session=await getAdminSession();if(!session)redirect("/admin/login");
 if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL is not configured");
 const sql=neon(process.env.DATABASE_URL);
 const rows=await sql`SELECT content_key,content_value FROM cms_content`;
 const values=Object.fromEntries(rows.map((r:any)=>[String(r.content_key),String(r.content_value)]));
 const fields=defaults.map((f:any)=>({key:f.key,section:f.section,label:f.label,type:f.type,value:values[f.key]??f.value}));
 return <main style={{minHeight:"100vh",background:"#f4f7ff",fontFamily:"Inter,Arial,sans-serif",color:"#17264a"}}>
  <header style={{height:72,background:"#fff",borderBottom:"1px solid #e6ebf4",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 4vw"}}><b>Portfolio Content Manager</b><Link href="/admin" style={{color:"#315eb5",textDecoration:"none"}}>← Dashboard</Link></header>
  <section style={{maxWidth:1180,margin:"0 auto",padding:"35px 22px"}}><h1 style={{fontSize:28,margin:"0 0 8px"}}>Manage website content</h1><p style={{color:"#71809a",fontSize:13}}>Edit the existing portfolio text and save individual fields. Existing records are preserved.</p><ContentEditor fields={fields}/></section>
 </main>;
}