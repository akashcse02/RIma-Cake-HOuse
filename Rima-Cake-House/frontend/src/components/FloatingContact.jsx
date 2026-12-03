import { MessageCircle, Facebook } from "lucide-react";
export default function FloatingContact(){
 const wa=import.meta.env.VITE_WHATSAPP_NUMBER||"8801785039400";
 const facebook=import.meta.env.VITE_FACEBOOK_PAGE||"https://www.facebook.com/profile.php?id=61587524031940";
 return <div className="floating-contact"><a href={`https://wa.me/${wa}?text=${encodeURIComponent("Hello Rima Cake House, I would like to know more about your cakes.")}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><MessageCircle size={19}/><span>WhatsApp</span></a><a href={facebook} target="_blank" rel="noreferrer" aria-label="Visit Facebook"><Facebook size={18}/><span>Facebook</span></a></div>;
}
