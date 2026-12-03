import { Link } from "react-router-dom";
import { Instagram, Facebook, MessageCircle, ArrowUpRight } from "lucide-react";
import { useStorefrontSettings } from "../context/StorefrontSettingsContext.jsx";

const adminFacebook = "https://www.facebook.com/md.akash.islam.61460";
const coAdminFacebook = "https://www.facebook.com/rima.yeasmin.9887";
const facebookPage = "https://www.facebook.com/profile.php?id=61587524031940";
const instagram = "https://www.instagram.com/akash1_official22/";
const whatsapp = "https://wa.me/8801785039400";

export default function Footer() {
  const { settings } = useStorefrontSettings();
  return <footer className="footer">
    <div className="footer-topline"><span>✦</span> A little sweetness for every story <span>✦</span></div>
    <div className="footer-grid">
      <div><img className="footer-logo" src={settings.brandLogo || "/rima-cake-logo.svg"} alt={settings.brandName || "Rima Cake House"}/><p>Little moments deserve a little sweetness. Beautifully handcrafted cakes for your celebrations.</p><a className="footer-contact-cta" href={whatsapp} target="_blank" rel="noreferrer">Chat with our team <ArrowUpRight size={15}/></a></div>
      <div><h4>Explore</h4><Link to="/shop">Shop cakes</Link><Link to="/finder">Cake finder</Link><Link to="/customize">Design your cake</Link><Link to="/festivals">Festival calendar</Link><Link to="/gallery">Customer gallery</Link></div>
      <div><h4>Customer care</h4><Link to="/track">Track an order</Link><Link to="/account">My account</Link><Link to="/subscriptions">Corporate orders</Link><a href="tel:+8801785039400">+880 1785-039400</a><span>Local area delivery</span></div>
      <div><h4>Follow the sweetness</h4><div className="socials"><a href={instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram/></a><a href={facebookPage} target="_blank" rel="noreferrer" aria-label="Facebook page"><Facebook/></a><a href={whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle/></a></div><p>Connect with our team and follow new creations.</p><div className="footer-people"><a href={adminFacebook} target="_blank" rel="noreferrer">Admin profile ↗</a><a href={coAdminFacebook} target="_blank" rel="noreferrer">Co-admin profile ↗</a></div></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Rima Cake House. All rights reserved.</span><span>Made for sweet moments.</span></div>
  </footer>;
}
