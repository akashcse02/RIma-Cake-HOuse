import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff, LockKeyhole, Sparkles } from "lucide-react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

export default function AdminLogin() {
  const [form,setForm]=useState({identifier:"",password:""});
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [show,setShow]=useState(false);
  const navigate=useNavigate();
  const {login}=useAuth();
  const reduceMotion=useReducedMotion();
  const submit=async e=>{e.preventDefault();setBusy(true);setError("");try{const {data}=await api.post("/auth/login",form);if(!["admin","coadmin"].includes(data.user.role))throw new Error("This account does not have staff access.");login(data);navigate("/admin");}catch(err){setError(err.response?.data?.message||err.message||"Login failed.");}finally{setBusy(false);}};
  return <main className="admin-auth-page"><ThemeToggle compact/><div className="admin-auth-glow admin-auth-glow-one"/><div className="admin-auth-glow admin-auth-glow-two"/><motion.form className="admin-auth-card" onSubmit={submit} initial={reduceMotion?false:{opacity:0,y:24,scale:.97}} animate={{opacity:1,y:0,scale:1}} transition={{duration:reduceMotion?0:.7,ease:"easeOut"}}>
    <div className="admin-auth-orbit"><span><LockKeyhole size={25}/></span><i/><b/><em/></div>
    <span className="admin-auth-kicker"><Sparkles size={14}/> RIMA CAKE HOUSE · PRIVATE ACCESS</span><h1>Welcome to<br/><em>the sweet studio.</em></h1><p>Manage your cakes, orders and customer moments from one place.</p>
    <label>Admin email or phone<input autoComplete="username" required value={form.identifier} onChange={e=>setForm({...form,identifier:e.target.value})} placeholder="admin@email.com / 017XXXXXXXX"/></label>
    <label>Password<div className="admin-password-field"><input type={show?"text":"password"} autoComplete="current-password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Enter your password"/><button type="button" onClick={()=>setShow(v=>!v)} aria-label="Toggle password visibility">{show?<EyeOff/>:<Eye/>}</button></div></label>
    {error&&<p className="error-message">{error}</p>}<button className="btn btn-dark full admin-auth-submit" disabled={busy}>{busy?"Opening dashboard...":"Enter dashboard"}<Sparkles size={16}/></button><small className="admin-auth-foot">Authorised staff only · Your session is protected</small>
  </motion.form></main>;
}
