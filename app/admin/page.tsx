import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { neon } from "@neondatabase/serverless";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function AdminDashboard(){
 const session=await getAdminSession();
 if(!session) redirect("/admin/login");
 let counts={content:0,orders:0,messages:0,unread:0,items:0};
 let connected=true;
 try{
  if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL missing");
  const sql=neon(process.env.DATABASE_URL);
  const rows=await sql`SELECT (SELECT COUNT(*)::int FROM cms_content) content,(SELECT COUNT(*)::int FROM cms_fiverr_orders) orders,(SELECT COUNT(*)::int FROM cms_messages) messages,(SELECT COUNT(*)::int FROM cms_messages WHERE is_read=FALSE) unread,(SELECT COUNT(*)::int FROM cms_items) items`;
  counts=rows[0] as typeof counts;
 }catch(error){connected=false;console.error("Admin dashboard read failed",error);}
 const cards=[["Content",counts.content,"/admin/content"],["Orders",counts.orders,"/admin/manage/orders"],["Messages",counts.messages,"/admin/manage/messages"],["Portfolio items",counts.items,"/admin/collections"]];
 return <main style={{minHeight:"100vh",background:"#f4f7ff",color:"#14254a",fontFamily:"Inter,Arial,sans-serif"}}>
  <header style={{height:76,background:"#fff",borderBottom:"1px solid #e6ebf4",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 5vw"}}><div><b>JS SALMAN</b><span style={{display:"block",fontSize:11,color:"#8190a8",marginTop:4}}>Admin workspace</span></div><div style={{display:"flex",alignItems:"center",gap:18}}><span style={{fontSize:13}}>{session.username}</span><form action="/api/admin/logout" method="post"><button style={{border:0,background:"#eef2fa",borderRadius:9,padding:"10px 15px",cursor:"pointer"}}>Logout</button></form></div></header>
  <section style={{maxWidth:1180,margin:"0 auto",padding:"42px 24px"}}><h1 style={{fontSize:30,margin:"0 0 8px"}}>Welcome back, {session.username}</h1><p style={{color:"#71809a",margin:"0 0 30px"}}>Manage your portfolio content and website enquiries.</p>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:16}}>{cards.map(([label,value,href])=><Link key={String(label)} href={String(href)} style={{background:"#fff",border:"1px solid #e6ebf4",borderRadius:15,padding:22,textDecoration:"none",color:"#14254a"}}><span style={{fontSize:13,color:"#7888a3"}}>{label}</span><b style={{display:"block",fontSize:30,marginTop:10}}>{value}</b></Link>)}</div>
   <h2 style={{fontSize:18,margin:"34px 0 15px"}}>Quick access</h2><div style={{display:"flex",flexWrap:"wrap",gap:12}}>{[["Manage content","/admin/content"],["Orders","/admin/manage/orders"],["Messages","/admin/manage/messages"],["Portfolio collections","/admin/collections"],["Analytics","/admin/analytics"],["Account settings","/admin/account"]].map(([label,href])=><Link key={href} href={href} style={{background:"#fff",border:"1px solid #e6ebf4",borderRadius:10,padding:"13px 17px",color:"#315eb5",textDecoration:"none",fontWeight:700,fontSize:13}}>{label} →</Link>)}</div>
   <p style={{fontSize:12,color:connected?"#16815a":"#b54708",marginTop:30}}>{connected?"Database connected":"Database unavailable"} · Secure admin workspace</p>
  </section>
 </main>;
}