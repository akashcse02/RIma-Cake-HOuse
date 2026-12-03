import { Link } from "react-router-dom";
import { getFestivalWindow } from "../components/FestivalTheme.jsx";
import { CalendarDays, ArrowRight, Sparkles } from "lucide-react";
const items=[
 {name:"ভ্যালেন্টাইনস ডে",en:"Valentine's Day",date:"১৪ ফেব্রুয়ারি",copy:"হৃদয়ের মানুষটির জন্য গোলাপি, রেড ভেলভেট ও চকলেট কালেকশন।",theme:"valentine",image:"https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=900&q=80"},
 {name:"আন্তর্জাতিক মাতৃভাষা দিবস",en:"Language Day",date:"২১ ফেব্রুয়ারি",copy:"বাংলা ভাষা ও সংস্কৃতির অনুপ্রেরণায় বিশেষ ডিজাইন।",theme:"language",image:"https://images.unsplash.com/photo-1542826438-bd32f43d626f?auto=format&fit=crop&w=900&q=80"},
 {name:"স্বাধীনতা দিবস",en:"Independence Day",date:"২৬ মার্চ",copy:"লাল-সবুজের অনুপ্রেরণায় উদযাপনের কেক।",theme:"independence",image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80"},
 {name:"পহেলা বৈশাখ",en:"Pohela Boishakh",date:"১৪ এপ্রিল",copy:"আলপনা, রঙ ও বৈশাখী আনন্দে সাজানো কালেকশন।",theme:"boishakh",image:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80"},
 {name:"বিজয় দিবস",en:"Victory Day",date:"১৬ ডিসেম্বর",copy:"লাল-সবুজের থিমে দেশপ্রেমের বিশেষ আয়োজন।",theme:"victory",image:"https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80"},
 {name:"ঈদ কালেকশন",en:"Eid Collection",date:"চাঁদ দেখা অনুযায়ী",copy:"ঈদুল ফিতর ও ঈদুল আজহার জন্য বিশেষ পারিবারিক কেক ও মিষ্টি আয়োজন।",theme:"eid",image:"https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80"},
 {name:"বড়দিন",en:"Christmas",date:"২৫ ডিসেম্বর",copy:"উষ্ণ মশলা, ক্রিম ও উৎসবের সাজে ক্রিসমাস কালেকশন।",theme:"christmas",image:"https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80"}
];
export default function Festivals(){
 const next=getFestivalWindow();
 return <main className="page-shell feature-page festival-page"><div className="festival-spotlight"><div><span className="eyebrow"><CalendarDays size={14}/> Celebrate the season</span><h1>{next.name}<br/><em>is getting closer.</em></h1><p>{next.daysLeft===0?"The celebration is today!":`${next.daysLeft} days to go`} · Our seasonal theme updates automatically as a festival approaches.</p><Link className="btn btn-light" to="/shop">Explore celebration cakes <ArrowRight size={16}/></Link></div><div className="festival-count"><strong>{String(next.daysLeft).padStart(2,"0")}</strong><span>DAYS TO GO</span><Sparkles/></div></div><div className="section-heading"><div><span className="eyebrow">Bangladesh celebration calendar</span><h2>Every season has<br/><em>a sweet story.</em></h2></div></div><div className="festival-grid">{items.map(item=><article className={`festival-card festival-${item.theme}`} key={item.theme}><img src={item.image} alt={item.en}/><div><span>{item.date}</span><h3>{item.name}</h3><small>{item.en}</small><p>{item.copy}</p><Link to="/shop">Explore collection <ArrowRight size={15}/></Link></div></article>)}</div><p className="feature-footnote">Eid collections will be announced when the dates are confirmed locally.</p></main>;
}
