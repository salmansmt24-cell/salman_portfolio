import {redirect} from "next/navigation";
import {getAdminSession} from "@/lib/admin-auth";
import BlogManager from "./blog-manager";
import LinkedInSettings from "./linkedin-settings";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function BlogAdminPage(){const session=await getAdminSession();if(!session)redirect("/admin/login");return <main style={{minHeight:"100vh",background:"#f5f7fb",color:"#1b2940",fontFamily:"Arial,sans-serif"}}><header style={{background:"#fff",borderBottom:"1px solid #e5ebf3",padding:"17px 4%",display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><strong>JS SALMAN · Blog</strong><div style={{fontSize:12,color:"#8794a8",marginTop:4}}>Post management · Signed in as {session.username}</div></div><a href="/blog" target="_blank" rel="noreferrer" style={{color:"#285db4",fontSize:12,textDecoration:"none"}}>View public blog ↗</a></header><section style={{maxWidth:1360,margin:"auto",padding:"30px clamp(14px,3vw,34px) 60px"}}><div style={{fontSize:11,color:"#6884b3",fontWeight:800,letterSpacing:1.3}}>PUBLISHING WORKSPACE</div><h1 style={{fontSize:30,margin:"8px 0"}}>Blog posts</h1><p style={{color:"#8190a5",fontSize:13,marginTop:0}}>Write, organize, optimize and publish articles on your website. Existing published articles are preserved.</p><LinkedInSettings/><BlogManager/></section></main>}
