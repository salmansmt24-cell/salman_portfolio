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

  return <main style={shell}>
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
