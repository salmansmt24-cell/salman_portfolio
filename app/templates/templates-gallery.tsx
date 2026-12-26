"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Template = { id: number; title: string; category: string; body: string; created_at: string; updated_at: string };

export default function TemplatesGallery() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [items, setItems] = useState<Template[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [active, setActive] = useState<Template | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch("/api/templates-vault", { cache: "no-store" });
    if (response.status === 401) { setUnlocked(false); return; }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load templates.");
    setItems(data.items || []);
    setUnlocked(true);
  }

  useEffect(() => { load().catch((e) => setError(e.message)); }, []);

  async function unlock(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/templates-vault", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not unlock.");
      setPassword("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not unlock templates.");
    } finally { setBusy(false); }
  }

  async function lock() {
    setBusy(true);
    try {
      await fetch("/api/templates-vault", { method: "DELETE" });
      setItems([]); setActive(null); setUnlocked(false);
    } finally { setBusy(false); }
  }

  const categories = useMemo(() => ["All", ...Array.from(new Set(items.map((x) => x.category || "General"))).sort()], [items]);
  const filtered = useMemo(() => items.filter((x) =>
    (category === "All" || (x.category || "General") === category) &&
    (!query || (x.title + " " + x.category + " " + x.body).toLowerCase().includes(query.toLowerCase()))
  ), [items, query, category]);

  const shell: React.CSSProperties = { minHeight: "100vh", background: "#f4f7fc", color: "#1b2940", fontFamily: "Arial,sans-serif" };
  const panel: React.CSSProperties = { background: "#fff", border: "1px solid #e4eaf2", borderRadius: 14, padding: 22 };
  const button: React.CSSProperties = { border: 0, borderRadius: 9, padding: "10px 15px", background: "#285fca", color: "#fff", fontWeight: 700, cursor: "pointer" };

  if (!unlocked) return <main style={{ ...shell, display: "grid", placeItems: "center", padding: 20 }}>
    <section style={{ ...panel, width: "min(100%, 420px)", boxShadow: "0 18px 55px #23395b12" }}>
      <div style={{ width: 46, height: 46, borderRadius: 13, background: "#edf3ff", display: "grid", placeItems: "center", color: "#285fca", fontSize: 22 }}>⌑</div>
      <p style={{ color: "#7890b2", fontSize: 11, fontWeight: 800, letterSpacing: 1.2, margin: "18px 0 6px" }}>JS SALMAN · PRIVATE COLLECTION</p>
      <h1 style={{ fontSize: 25, margin: "0 0 8px" }}>Private Templates</h1>
      <p style={{ color: "#7b899d", fontSize: 13, lineHeight: 1.65 }}>Enter your password to view the saved template collection. This area is private.</p>
      <form onSubmit={unlock}>
        <label htmlFor="template-password" style={{ display: "block", fontSize: 12, fontWeight: 700, margin: "18px 0 7px" }}>Access password</label>
        <input id="template-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter private vault password" style={{ boxSizing: "border-box", width: "100%", border: "1px solid #dce4ef", borderRadius: 9, padding: 12, fontSize: 14 }} />
        {error && <p role="alert" style={{ color: "#bd3e3e", fontSize: 12 }}>{error}</p>}
        <button disabled={busy} style={{ ...button, width: "100%", marginTop: 14 }}>{busy ? "Checking…" : "Unlock templates"}</button>
      </form>
      <a href="/" style={{ display: "inline-block", marginTop: 18, color: "#71829b", fontSize: 12, textDecoration: "none" }}>← Back to website</a>
    </section>
  </main>;

  return <main className="pv-redesign" style={shell}><style jsx global>{`
.pv-redesign main[style]{background:#f3f6fd!important;color:#182944!important;font-family:Inter,"DM Sans",ui-sans-serif,system-ui,sans-serif!important}
.pv-redesign main[style]>header{height:68px!important;box-sizing:border-box!important;padding:12px max(24px,calc((100% - 1180px)/2))!important;background:#fff!important;border-bottom:1px solid #e6ebf4!important}
.pv-redesign main[style]>header>div:first-child{font-size:12px!important;letter-spacing:1px!important;font-weight:850!important;color:#172944!important}
.pv-redesign main[style]>header button{padding:10px 14px!important;background:#f5f8fd!important;border:1px solid #e0e8f5!important;color:#3d5577!important}
.pv-redesign main[style]>section:not([role="dialog"]){max-width:1180px!important;padding:38px 24px 64px!important}
.pv-redesign main[style]>section:not([role="dialog"])>p:first-child{font-size:10px!important;font-weight:850!important;letter-spacing:1.5px!important;color:#3974c8!important;margin:0 0 9px!important}
.pv-redesign main[style]>section:not([role="dialog"])>h1{font-size:30px!important;line-height:1.2!important;letter-spacing:-.9px!important;color:#142746!important;font-weight:800!important;margin:0!important}
.pv-redesign main[style]>section:not([role="dialog"])>p:nth-of-type(2){font-size:12px!important;color:#7e8da5!important;margin:8px 0 22px!important}
.pv-redesign main[style]>section:not([role="dialog"])>div[style*="display: flex"]{padding:12px!important;border:1px solid #e3eaf4!important;border-radius:13px!important;box-shadow:0 5px 18px #203c6810!important;gap:10px!important}
.pv-redesign main[style]>section:not([role="dialog"])>div[style*="display: flex"] input{height:42px!important;box-sizing:border-box!important;padding:0 13px!important;border-radius:9px!important;font-size:12px!important}
.pv-redesign main[style]>section:not([role="dialog"])>div[style*="display: flex"] select{height:42px!important;min-width:145px!important;padding:0 12px!important;border-radius:9px!important;font-size:11px!important}
.pv-redesign main[style]>section:not([role="dialog"])>div[style*="display: grid"]{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:13px!important}
.pv-redesign main[style]>section:not([role="dialog"]) article{min-width:0!important;min-height:172px!important;box-sizing:border-box!important;padding:16px!important;border:1px solid #e2e9f3!important;border-radius:12px!important;box-shadow:0 3px 12px #233e6808!important;display:flex!important;flex-direction:column!important}
.pv-redesign main[style]>section:not([role="dialog"]) article>div:first-child{font-size:9px!important;font-weight:850!important;letter-spacing:.65px!important;color:#6e8bb5!important;text-transform:uppercase!important}
.pv-redesign main[style]>section:not([role="dialog"]) article h2{font-size:14px!important;line-height:1.4!important;font-weight:750!important;color:#1c304d!important;margin:8px 0 7px!important}
.pv-redesign main[style]>section:not([role="dialog"]) article p{font-size:10px!important;line-height:1.65!important;color:#7b899e!important;max-height:50px!important}
.pv-redesign main[style]>section:not([role="dialog"]) article>div:last-child{margin-top:auto!important;padding-top:13px!important}
.pv-redesign main[style]>section:not([role="dialog"]) article button{padding:9px 12px!important;border-radius:8px!important;font-size:10px!important;background:#2865ca!important}
.pv-redesign main[style]>div[role="dialog"]{background:#0d1a2f9e!important;backdrop-filter:blur(5px)!important}
.pv-redesign main[style]>div[role="dialog"]>section{width:min(100%,820px)!important;max-height:88vh!important;padding:0!important;border:1px solid #e3eaf4!important;border-radius:16px!important;box-shadow:0 25px 90px #07152d55!important;overflow:auto!important}
.pv-redesign main[style]>div[role="dialog"]>section>div:first-child{padding:20px 23px!important;border-bottom:1px solid #e9eef5!important}
.pv-redesign main[style]>div[role="dialog"]>section h2{font-size:19px!important;line-height:1.35!important;color:#172b49!important}
.pv-redesign main[style]>div[role="dialog"] pre{margin:0 23px 18px!important;padding:19px!important;border:1px solid #e7edf5!important;border-radius:11px!important;background:#f8fafd!important;color:#3b4d67!important;font:12px/1.8 ui-monospace,monospace!important}
.pv-redesign main[style]>div[role="dialog"]>section>button{margin:0 23px 20px!important;padding:11px 16px!important;background:#2865ca!important}
@media(max-width:900px){.pv-redesign main[style]>section:not([role="dialog"])>div[style*="display: grid"]{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:600px){.pv-redesign main[style]>header{height:60px!important;padding:10px 14px!important}.pv-redesign main[style]>section:not([role="dialog"]){padding:27px 14px 44px!important}.pv-redesign main[style]>section:not([role="dialog"])>div[style*="display: flex"]{flex-direction:column!important;align-items:stretch!important}.pv-redesign main[style]>section:not([role="dialog"])>div[style*="display: flex"] select{width:100%!important}.pv-redesign main[style]>section:not([role="dialog"])>div[style*="display: grid"]{grid-template-columns:1fr!important}.pv-redesign main[style]>div[role="dialog"]{padding:10px!important}.pv-redesign main[style]>div[role="dialog"]>section{max-height:92vh!important}.pv-redesign main[style]>div[role="dialog"] pre{margin:0 14px 14px!important}.pv-redesign main[style]>div[role="dialog"]>section>div:first-child{padding:16px!important}}
`}</style>
    <header style={{ background: "#fff", borderBottom: "1px solid #e5ebf3", padding: "17px max(22px, calc((100% - 1180px)/2))", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
      <div><b style={{ letterSpacing: .4 }}>JS SALMAN</b><div style={{ color: "#8794a8", fontSize: 11, marginTop: 4 }}>Private template collection</div></div>
      <button onClick={lock} disabled={busy} style={{ ...button, background: "#f0f4fa", color: "#435875" }}>Lock gallery</button>
    </header>
    <section style={{ maxWidth: 1180, margin: "auto", padding: "34px 22px" }}>
      <p style={{ color: "#718bb2", fontSize: 11, fontWeight: 800, letterSpacing: 1.3 }}>YOUR WORKSPACE</p>
      <h1 style={{ fontSize: 30, margin: "5px 0" }}>Private Templates</h1>
      <p style={{ color: "#8290a3", fontSize: 13 }}>Browse and copy your saved reusable templates.</p>
      <div style={{ ...panel, marginTop: 22, display: "flex", flexWrap: "wrap", gap: 10 }}>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search templates…" style={{ flex: "1 1 240px", minWidth: 0, border: "1px solid #e0e7f0", borderRadius: 9, padding: 11 }} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ border: "1px solid #e0e7f0", borderRadius: 9, padding: 11, background: "#fff" }}>{categories.map((x) => <option key={x}>{x}</option>)}</select>
      </div>
      {filtered.length === 0 ? <div style={{ ...panel, textAlign: "center", marginTop: 16, padding: 55, color: "#8190a5" }}>No templates found.</div> :
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,280px),1fr))", gap: 14, marginTop: 16 }}>
          {filtered.map((item) => <article key={item.id} style={{ ...panel, padding: 18 }}>
            <div style={{ color: "#718bb2", fontSize: 10, fontWeight: 800, letterSpacing: .8 }}>{item.category || "General"}</div>
            <h2 style={{ fontSize: 16, margin: "9px 0", lineHeight: 1.4 }}>{item.title}</h2>
            <p style={{ color: "#78879c", fontSize: 12, lineHeight: 1.6, whiteSpace: "pre-wrap", maxHeight: 72, overflow: "hidden" }}>{item.body}</p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 14 }}>
              <span style={{ color: "#9aa5b4", fontSize: 10 }}>Updated {new Date(item.updated_at || item.created_at).toLocaleDateString()}</span>
              <button onClick={() => setActive(item)} style={button}>View template</button>
            </div>
          </article>)}
        </div>}
    </section>
    {active && <div role="dialog" aria-modal="true" aria-label={active.title} onClick={() => setActive(null)} style={{ position: "fixed", inset: 0, zIndex: 10, background: "#101b2d99", display: "grid", placeItems: "center", padding: 18 }}>
      <section onClick={(e) => e.stopPropagation()} style={{ ...panel, width: "min(100%,720px)", maxHeight: "85vh", overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}><div><small style={{ color: "#718bb2" }}>{active.category}</small><h2 style={{ fontSize: 20 }}>{active.title}</h2></div><button onClick={() => setActive(null)} style={{ ...button, background: "#edf2f8", color: "#435875" }}>Close</button></div>
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", font: "13px/1.7 Arial,sans-serif", color: "#40516a", background: "#f7f9fc", border: "1px solid #e8edf4", borderRadius: 10, padding: 16 }}>{active.body}</pre>
        <button onClick={() => navigator.clipboard.writeText(active.body)} style={button}>Copy template</button>
      </section>
    </div>}
  </main>;
}
