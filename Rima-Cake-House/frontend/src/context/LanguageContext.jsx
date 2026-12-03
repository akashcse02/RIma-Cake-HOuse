import { createContext, useContext, useEffect, useMemo, useState } from "react";

const LanguageContext = createContext(null);
const dictionary = {
  en: {
    home:"Home", shop:"Shop", story:"Our Story", track:"Track Order", bag:"Bag",
    made:"Handcrafted with love · Freshly made for your special moments",
    explore:"Explore cakes", find:"Find your cake", occasion:"A little something for every occasion.",
    collection:"The Rima Cake collection", search:"Search your favourite cake...", all:"All",
    custom:"Design your cake", gift:"Surprise gift", finder:"Cake finder", festivals:"Festival calendar",
    memories:"Remember dates", rewards:"Sweet rewards", gallery:"Customer gallery",
    subscriptions:"Subscriptions & corporate", trackTitle:"Track your order",
    bengali:"বাংলা", english:"English"
  },
  bn: {
    home:"হোম", shop:"কেক শপ", story:"আমাদের গল্প", track:"অর্ডার ট্র্যাক", bag:"ব্যাগ",
    made:"ভালোবাসায় তৈরি · আপনার বিশেষ মুহূর্তের জন্য",
    explore:"কেক দেখুন", find:"আপনার কেক খুঁজুন", occasion:"প্রতিটি উপলক্ষের জন্য মিষ্টি আয়োজন।",
    collection:"রাইমকেক কালেকশন", search:"আপনার পছন্দের কেক খুঁজুন...", all:"সব",
    custom:"নিজের কেক ডিজাইন করুন", gift:"সারপ্রাইজ গিফট", finder:"কেক খুঁজে নিন", festivals:"উৎসব ক্যালেন্ডার",
    memories:"বিশেষ তারিখ সংরক্ষণ", rewards:"সুইট রিওয়ার্ডস", gallery:"কাস্টমার গ্যালারি",
    subscriptions:"সাবস্ক্রিপশন ও কর্পোরেট", trackTitle:"আপনার অর্ডার ট্র্যাক করুন",
    bengali:"বাংলা", english:"English"
  }
};
export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem("rch_language") || "en");
  useEffect(()=>{document.documentElement.lang=language;},[language]);
  const toggle = () => setLanguage(current => {
    const next = current === "en" ? "bn" : "en";
    localStorage.setItem("rch_language", next);
    document.documentElement.lang = next;
    return next;
  });
  const value = useMemo(() => ({ language, toggle, t: key => dictionary[language]?.[key] || key }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export const useLanguage = () => useContext(LanguageContext);
