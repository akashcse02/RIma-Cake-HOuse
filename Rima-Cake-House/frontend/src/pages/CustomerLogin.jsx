import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api.js";

export default function CustomerLogin() {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const submit = async event => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const { data } = await api.post("/auth/login", form);
      if (data.user.role !== "customer") throw new Error("Please use the Admin sign-in page for staff accounts.");
      login(data); navigate("/account");
    } catch (err) { setError(err.response?.data?.message || err.message || "Could not sign in."); }
    finally { setBusy(false); }
  };
  return <main className="auth-page"><div className="auth-decoration auth-decoration-one"/><div className="auth-decoration auth-decoration-two"/><section className="auth-card">
    <div className="auth-brand-mark"><span><Sparkles/></span><small>RIMA CAKE HOUSE</small></div>
    <span className="eyebrow">Welcome back</span><h1>Your sweet moments<br/><em>start here.</em></h1><p className="auth-subtitle">Sign in to view your orders, save favourites and keep your celebrations close.</p>
    <form onSubmit={submit} className="auth-form">
      <label>Email or phone number<input autoComplete="username" required value={form.identifier} onChange={e=>setForm(v=>({...v,identifier:e.target.value}))} placeholder="you@example.com / 01XXXXXXXXX"/></label>
      <label>Password<div className="password-field"><input autoComplete="current-password" type={showPassword?"text":"password"} required value={form.password} onChange={e=>setForm(v=>({...v,password:e.target.value}))} placeholder="Your password"/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?"Hide password":"Show password"}>{showPassword?<EyeOff/>:<Eye/>}</button></div></label>
      {error&&<p className="error-message">{error}</p>}
      <button className="btn btn-dark full auth-submit" disabled={busy}>{busy?"Signing in...":"Sign in to your account"}<ArrowRight size={17}/></button>
    </form>
    <p className="auth-switch">New to Rima Cake? <Link to="/register">Create an account</Link></p>
    <Link className="auth-staff-link" to="/admin/login"><LockKeyhole size={14}/> Staff / Admin sign in</Link>
  </section></main>;
}
