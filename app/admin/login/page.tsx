"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [username,setUsername]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const router=useRouter();
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const response=await fetch("/api/admin/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({username,password})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Unable to sign in.");
      router.replace("/admin"); router.refresh();
    } catch(err) { setError(err instanceof Error?err.message:"Unable to sign in."); }
    finally { setBusy(false); }
  }
  const field:React.CSSProperties={width:"100%",boxSizing:"border-box",padding:"14px 15px",border:"1px solid #dce4f0",borderRadius:11,fontSize:14,margin:"8px 0 19px",outlineColor:"#315eb5"};
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"radial-gradient(circle at 15% 10%,#e8efff,#f7f9fd 55%,#f1f2ff)",fontFamily:"Inter,Arial,sans-serif"}}>
    <form onSubmit={submit} style={{width:"100%",maxWidth:430,background:"#fff",padding:36,borderRadius:20,border:"1px solid #e5eaf3",boxShadow:"0 24px 70px #203a6518"}}>
      <div style={{display:"flex",alignItems:"center",gap:11}}><span style={{width:42,height:42,borderRadius:13,display:"grid",placeItems:"center",background:"#edf1ff",color:"#315eb5",fontWeight:900,fontSize:20}}>S</span><span><b style={{display:"block",fontSize:12,letterSpacing:1,color:"#263b65"}}>JS SALMAN PORTFOLIO</b><small style={{color:"#94a0b4"}}>Secure admin workspace</small></span></div>
      <h1 style={{fontSize:28,color:"#172b4d",margin:"27px 0 7px"}}>Welcome back</h1>
      <p style={{fontSize:13,color:"#7b8aa2",margin:"0 0 25px"}}>Sign in to manage your portfolio website.</p>
      <label style={{fontSize:12,fontWeight:700,color:"#34445d"}}>Username</label>
      <input required autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} style={field}/>
      <label style={{fontSize:12,fontWeight:700,color:"#34445d"}}>Password</label>
      <input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} style={field}/>
      {error&&<p role="alert" style={{color:"#b42318",fontSize:12,margin:"0 0 15px"}}>{error}</p>}
      <button disabled={busy} style={{width:"100%",padding:14,border:0,borderRadius:11,background:"#315eb5",color:"#fff",fontWeight:800,fontSize:14,cursor:"pointer",opacity:busy?.7:1}}>{busy?"Verifying…":"Sign in securely"}</button>
      <p style={{fontSize:11,color:"#98a3b5",textAlign:"center",margin:"21px 0 0"}}>Protected administrator access</p>
    </form>
  </main>;
}