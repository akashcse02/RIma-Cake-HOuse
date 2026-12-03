import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CakeSlice, Minus, Plus, Sparkles } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const sizeFor = people => people <= 4 ? "0.5 kg" : people <= 8 ? "1 kg" : people <= 14 ? "1.5 kg" : "2 kg";
const baseFor = size => ({ "0.5 kg":750, "1 kg":1350, "1.5 kg":1950, "2 kg":2550 }[size]);
const flavours = [{name:"Chocolate",extra:0},{name:"Vanilla",extra:0},{name:"Red Velvet",extra:150},{name:"Butterscotch",extra:100},{name:"Lemon",extra:100}];
const finishes = [{name:"Classic cream",extra:0},{name:"Floral piping",extra:180},{name:"Premium fondant",extra:350},{name:"Photo / printed topper",extra:250}];
export default function CustomCake() {
  const { addCustom } = useCart();
  const navigate = useNavigate();
  const {language}=useLanguage(); const bn=language==="bn";
  const [people,setPeople] = useState(8);
  const [flavour,setFlavour] = useState("Chocolate");
  const [finish,setFinish] = useState("Classic cream");
  const [message,setMessage] = useState("শুভ জন্মদিন!");
  const [colour,setColour] = useState("#f4c8c2");
  const [note,setNote] = useState("");
  const size = sizeFor(people);
  const price = useMemo(() => baseFor(size) + flavours.find(x=>x.name===flavour).extra + finishes.find(x=>x.name===finish).extra, [size,flavour,finish]);
  const submit = () => {
    addCustom({ people, size, flavour, finish, message, colour, note, estimatedPrice:price });
    navigate("/cart");
  };
  return <main className="page-shell feature-page customizer-page">
    <div className="page-intro compact"><span className="eyebrow">{bn?"আপনার ভাবনা, আমাদের ওভেন":"Your idea, our oven"}</span><h1>{bn?"নিজের মতো করে":"Design a cake"}<br/><em>{bn?"কেক সাজিয়ে নিন":"that feels like yours."}</em></h1><p>{bn?"সাইজ, স্বাদ ও সাজ বেছে নিন। কেকের ওপর বাংলা বা ইংরেজি বার্তা প্রিভিউ দেখুন।":"Choose the size, flavour and finish. Your message will be previewed in Bangla or English."}</p></div>
    <div className="customizer-layout">
      <section className="customizer-controls">
        <div className="feature-card"><span className="step-number">01</span><h2>{bn?"কতজন খাবেন?":"How many guests?"}</h2><div className="people-control"><button onClick={()=>setPeople(v=>Math.max(2,v-1))} aria-label="Fewer guests"><Minus/></button><strong>{people}</strong><button onClick={()=>setPeople(v=>Math.min(30,v+1))} aria-label="More guests"><Plus/></button></div><input className="people-slider" type="range" min="2" max="30" value={people} onChange={e=>setPeople(Number(e.target.value))}/><div className="range-labels"><span>2 people</span><span>30 people</span></div><p className="size-recommendation">Recommended size: <b>{size}</b></p></div>
        <div className="feature-card"><span className="step-number">02</span><h2>{bn?"স্বাদ বেছে নিন":"Choose your flavour"}</h2><div className="choice-grid">{flavours.map(f=><button key={f.name} className={flavour===f.name?"choice-card selected":"choice-card"} onClick={()=>setFlavour(f.name)}><b>{f.name}</b><small>{f.extra?`+৳${f.extra}`:"Included"}</small></button>)}</div></div>
        <div className="feature-card"><span className="step-number">03</span><h2>{bn?"কেকের সাজ বেছে নিন":"Choose the finish"}</h2><div className="choice-grid">{finishes.map(f=><button key={f.name} className={finish===f.name?"choice-card selected":"choice-card"} onClick={()=>setFinish(f.name)}><b>{f.name}</b><small>{f.extra?`+৳${f.extra}`:"Included"}</small></button>)}</div></div>
        <div className="feature-card"><span className="step-number">04</span><h2>{bn?"কেকের ওপর বার্তা লিখুন":"Add a cake message"}</h2><label className="field-label">বাংলা বা English message<input maxLength="42" value={message} onChange={e=>setMessage(e.target.value)} placeholder="শুভ জন্মদিন রিমি"/></label><label className="field-label">Cream colour<input className="colour-input" type="color" value={colour} onChange={e=>setColour(e.target.value)}/></label><label className="field-label">Extra design notes<textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Tell us about your inspiration..."/></label></div>
      </section>
      <aside className="cake-preview-sticky"><div className="cake-preview-stage"><span className="preview-label"><Sparkles size={14}/> LIVE PREVIEW</span><div className="preview-cake" style={{"--cake-colour":colour}}><div className="cake-topper">{message || "Your message"}</div><div className="cake-tier tier-top"/><div className="cake-tier tier-bottom"/><div className="cake-plate"/></div><span className="preview-note">Illustrative preview · final decoration may vary slightly</span></div><div className="preview-summary"><div><span>Serves</span><b>{people} people</b></div><div><span>Size</span><b>{size}</b></div><div><span>Flavour</span><b>{flavour}</b></div><div><span>Finish</span><b>{finish}</b></div><div className="preview-total"><span>Estimated price</span><strong>৳{price.toLocaleString("en-BD")}</strong></div><button className="btn btn-dark full" onClick={submit}><CakeSlice size={17}/> {bn?"কাস্টম কেক ব্যাগে যোগ করুন":"Add custom cake to bag"}</button><small>Final price and design are confirmed by the bakery before baking.</small></div></aside>
    </div>
    <div className="nokshi-divider">✦　✧　✦　✧　✦　✧　✦</div>
    <p className="feature-footnote">Want to surprise someone? <Link to="/gift/create">Create a QR surprise gift card <span>→</span></Link></p>
  </main>;
}
