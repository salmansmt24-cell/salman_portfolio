"use client";
import {useMemo,useState} from "react";
type Field={key:string;section:string;label:string;type:string;value:string};
export default function ContentEditor({fields}:{fields:Field[]}){
 const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(fields.map(f=>[f.key,f.value])));
 const [query,setQuery]=useState("");const [section,setSection]=useState("All sections");const [busy,setBusy]=useState("");const [status,setStatus]=useState<Record<string,string>>({});
 const sections=useMemo(()=>["All sections",...Array.from(new Set(fields.map(f=>f.section)))],[fields]);
 const filtered=useMemo(()=>fields.filter(f=>(section==="All sections"||f.section===section)&&(!query||f.label.toLowerCase().includes(query.toLowerCase())||f.key.toLowerCase().includes(query.toLowerCase()))),[fields,section,query]);
 async function save(f:Field){setBusy(f.key);setStatus(s=>({...s,[f.key]:""}));try{const r=await fetch("/api/admin/content",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({key:f.key,value:values[f.key]})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Save failed");setStatus(s=>({...s,[f.key]:"Saved"}));}catch(e){setStatus(s=>({...s,[f.key]:e instanceof Error?e.message:"Save failed"}));}finally{setBusy("");}}
 return <div>
  <div style={{display:"flex",gap:10,flexWrap:"wrap",margin:"25px 0"}}><input aria-label="Search fields" placeholder="Search content fields…" value={query} onChange={e=>setQuery(e.target.value)} style={{flex:"1 1 260px",padding:12,border:"1px solid #dce4f0",borderRadius:9}}/><select value={section} onChange={e=>setSection(e.target.value)} style={{padding:12,border:"1px solid #dce4f0",borderRadius:9}}>{sections.map(s=><option key={s}>{s}</option>)}</select></div>
  <p style={{fontSize:12,color:"#7888a3"}}>{filtered.length} fields shown · {fields.length} total</p>
  <div style={{display:"grid",gap:12}}>{filtered.map(f=><article key={f.key} style={{background:"#fff",border:"1px solid #e5eaf3",borderRadius:13,padding:17}}>
   <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}><div><b style={{fontSize:13}}>{f.label}</b><small style={{display:"block",color:"#8a97ac",marginTop:4}}>{f.section} · {f.key}</small></div><span style={{fontSize:11,color:status[f.key]==="Saved"?"#16815a":"#b54708"}}>{status[f.key]}</span></div>
   <textarea value={values[f.key]??""} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))} rows={Math.min(6,Math.max(2,Math.ceil((values[f.key]??"").length/110)))} style={{width:"100%",boxSizing:"border-box",marginTop:12,padding:12,border:"1px solid #dce4f0",borderRadius:9,font:"13px/1.6 inherit",resize:"vertical"}}/>
   <div style={{display:"flex",justifyContent:"flex-end",marginTop:10}}><button disabled={busy===f.key} onClick={()=>save(f)} style={{border:0,borderRadius:8,padding:"9px 16px",background:"#315eb5",color:"#fff",fontWeight:700,cursor:"pointer"}}>{busy===f.key?"Saving…":"Save field"}</button></div>
  </article>)}</div>
 </div>;
}