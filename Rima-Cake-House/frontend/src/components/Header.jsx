import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Menu, X, Search, Heart, UserRound, Languages, Sparkles } from "lucide-react";
import { useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { useStorefrontSettings } from "../context/StorefrontSettingsContext.jsx";

export default function Header() {
  const { count } = useCart();
  const { user } = useAuth();
  const { language, toggle, t } = useLanguage();
  const { settings } = useStorefrontSettings();
  const [open, setOpen] = useState(false);
  const accountPath = user ? (user.role === "admin" || user.role === "coadmin" ? "/admin" : "/account") : "/login";
  const links = [[t("home"), "/"], [t("shop"), "/shop"], [t("finder"), "/finder"], [t("custom"), "/customize"], [t("festivals"), "/festivals"], [t("story"), "/about"]];
  return <>
    <div className="topline"><span className="topline-spark">✦</span> {t("made")} <span className="topline-spark">✦</span></div>
    <header className="header">
      <Link to="/" className="brand" aria-label="Rima Cake House home"><img src={settings.brandLogo || "/rima-cake-logo.svg"} alt={settings.brandName || "Rima Cake House"} /></Link>
      <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X/> : <Menu/>}</button>
      <nav className={open ? "nav open" : "nav"} aria-label="Main navigation">
        {links.map(([label, path]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}>{label}</NavLink>)}
        <div className="nav-more"><span>More <Sparkles size={12}/></span><div className="nav-more-menu"><Link to="/gift/create" onClick={()=>setOpen(false)}>Surprise gift</Link><Link to="/gallery" onClick={()=>setOpen(false)}>Customer gallery</Link><Link to="/memories" onClick={()=>setOpen(false)}>Special dates</Link><Link to="/rewards" onClick={()=>setOpen(false)}>Sweet rewards</Link><Link to="/subscriptions" onClick={()=>setOpen(false)}>Corporate orders</Link><Link to="/track" onClick={()=>setOpen(false)}>Track order</Link></div></div>
      </nav>
      <div className="header-actions">
        <ThemeToggle/>
        <button className="language-toggle" onClick={toggle} aria-label="Toggle language"><Languages size={16}/>{language === "en" ? "বাংলা" : "EN"}</button>
        <Link to="/shop" className="header-search" aria-label="Browse cakes"><Search size={18}/></Link>
        <Link to="/wishlist" className="header-search" aria-label="Wishlist"><Heart size={18}/></Link>
        <Link to={accountPath} className="header-account" aria-label={user ? "My account" : "Sign in"}><UserRound size={18}/><span>{user ? user.name.split(" ")[0] : (language === "bn" ? "লগইন" : "Sign in")}</span></Link>
        <Link to="/cart" className="cart-link" aria-label={`Shopping bag with ${count} items`}><ShoppingBag size={19}/><span>{t("bag")}</span><b>{count}</b></Link>
      </div>
    </header>
  </>;
}
