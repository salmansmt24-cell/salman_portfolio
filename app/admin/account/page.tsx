import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminAccountPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return <main className="content-management-page">
    <header className="content-management-header">
      <div className="content-header-brand"><span className="content-brand-mark">S</span><div><strong>JS SALMAN CMS</strong><small>Account & security · Signed in as {session.username}</small></div></div>
      <Link href="/admin" className="content-back-link">← Overview</Link>
    </header>
    <section className="content-management-wrap">
      <div className="content-hero">
        <div className="content-hero-copy"><span className="content-eyebrow">WORKSPACE SECURITY</span><h1>Account & security</h1><p>Review the active administrator account and the protections applied to this dashboard session.</p></div>
        <div className="content-hero-badge"><span className="content-live-dot"/> Signed in</div>
      </div>
      <div className="content-summary">
        <div className="content-summary-item"><span className="content-summary-icon">S</span><div><strong>{session.username}</strong><small>Authenticated administrator</small></div></div>
        <div className="content-summary-item"><span className="content-summary-icon">⌁</span><div><strong>12 hours</strong><small>Maximum session lifetime</small></div></div>
        <div className="content-summary-item"><span className="content-summary-icon">✓</span><div><strong>Protected</strong><small>HttpOnly · Secure in production · SameSite=Lax</small></div></div>
      </div>
      <section className="analytics-panel">
        <h2>Session protection</h2>
        <p style={{color:"#8290a7",fontSize:12,lineHeight:1.8}}>The dashboard uses a signed administrator session cookie. The cookie is not readable by browser JavaScript, is marked Secure on production, and expires automatically. Sign out when using a shared device.</p>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:18}}>
          <form action="/api/admin/logout" method="post"><button type="submit" style={{border:0,borderRadius:9,padding:"10px 15px",background:"#24395f",color:"#fff",fontWeight:750}}>Sign out</button></form>
          <Link href="/" className="content-preview-link">View public website ↗</Link>
        </div>
      </section>
    </section>
  </main>;
}