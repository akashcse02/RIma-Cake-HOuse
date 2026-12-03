import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const [form,setForm] = useState({name:"",phone:"",email:"",password:"",confirmPassword:""});
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const {login} = useAuth();
  const navigate = useNavigate();
  const update = e => setForm(v=>({...v,[e.target.name]:e.target.value}));
  const submit = async e => {
    e.preventDefault(); setError("");
    if(form.password.length<8){setError("Use a password with at least 8 characters.");return;}
    if(form.password!==form.confirmPassword){setError("Your passwords do not match.");return;}
    setBusy(true);
    try { const {data}=await api.post("/auth/register",{name:form.name,phone:form.phone,email:form.email,password:form.password}); login(data); navigate("/account"); }
    catch(err){setError(err.response?.data?.message||"Could not create your account.");}
    finally{setBusy(false);}
  };
  return <main className="auth-page"><div className="auth-decoration auth-decoration-one"/><div className="auth-decoration auth-decoration-two"/><section className="auth-card auth-card-wide">
    <div className="auth-brand-mark"><span><Sparkles/></span><small>RIMA CAKE HOUSE</small></div><span className="eyebrow">Join the sweet circle</span><h1>Create your<br/><em>little account.</em></h1><p className="auth-subtitle">Keep your orders and favourite cakes together in one lovely place.</p>
    <form onSubmit={submit} className="auth-form auth-form-grid">
      <label>Full name<input name="name" autoComplete="name" required value={form.name} onChange={update} placeholder="Your name"/></label>
      <label>Phone number<input name="phone" autoComplete="tel" required value={form.phone} onChange={update} placeholder="01XXXXXXXXX"/></label>
      <label className="auth-full">Email address<input name="email" type="email" autoComplete="email" required value={form.email} onChange={update} placeholder="you@example.com"/></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={update} placeholder="At least 8 characters"/></label>
      <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength="8" required value={form.confirmPassword} onChange={update} placeholder="Repeat password"/></label>
      {error&&<p className="error-message auth-full">{error}</p>}
      <button className="btn btn-dark full auth-submit auth-full" disabled={busy}>{busy?"Creating account...":"Create my account"}<ArrowRight size={17}/></button>
    </form>
    <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
  </section></main>;
}
