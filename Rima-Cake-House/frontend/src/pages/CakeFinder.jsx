import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import api from "../api";
import ProductCard from "../components/ProductCard";
import { useLanguage } from "../context/LanguageContext.jsx";
const fallback = [
 { _id:"a",name:"Classic Chocolate Truffle",category:"Chocolate",price:1250,weight:"1 kg",image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85",tags:["birthday"] },
 { _id:"b",name:"Strawberry Dream",category:"Fruit Cakes",price:1450,weight:"1 kg",image:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=85",tags:["anniversary"] },
 { _id:"c",name:"Vanilla Cloud",category:"Classic",price:1100,weight:"1 kg",image:"https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=85",tags:["birthday"] },
 { _id:"d",name:"Mini Cupcake Box",category:"Cupcakes",price:650,weight:"6 pieces",image:"https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=900&q=85",tags:["party"] }
];
export default function CakeFinder(){
 const {language}=useLanguage(); const bn=language==="bn";
 const [products,setProducts]=useState(fallback);
 const [occasion,setOccasion]=useState("birthday");
 const [flavour,setFlavour]=useState("any");
 const [budget,setBudget]=useState(1600);
 const [step,setStep]=useState(0);
 useEffect(()=>{api.get("/products").then(({data})=>data.products?.length&&setProducts(data.products)).catch(()=>{});},[]);
 const recommendations=useMemo(()=>{
  const scored=products.map(p=>{
   const tags=(p.tags||[]).join(" ").toLowerCase();
   const text=`${p.name} ${p.category} ${p.description||""} ${tags}`.toLowerCase();
   const flavourMatch=flavour==="any"||text.includes(flavour);
   const occasionMatch=tags.includes(occasion)||text.includes(occasion);
   return {...p,_score:(occasionMatch?3:0)+(flavourMatch?2:0)};
  }).filter(p=>Number(p.price)<=budget);
  scored.sort((a,b)=>b._score-a._score || Number(a.price)-Number(b.price));
  return scored.slice(0,3);
 },[products,flavour,budget,occasion]);
 return <main className="page-shell feature-page finder-page"><div className="page-intro compact"><span className="eyebrow"><Sparkles size={14}/> {bn?"আপনার পছন্দের কেক":"Your personal cake match"}</span><h1>{bn?"খুঁজে নিন আপনার":"Let's find your"}<br/><em>{bn?"পারফেক্ট কেক":"perfect cake."}</em></h1><p>{bn?"তিনটি সহজ প্রশ্নের উত্তরে পান তিনটি কেকের পরামর্শ।":"Three quick questions. Three sweet recommendations."}</p></div><div className="finder-card"><div className="finder-progress"><span style={{width:`${(step+1)/3*100}%`}}/></div>{step===0&&<section><span className="eyebrow">Question 01 / 03</span><h2>{bn?"কী উপলক্ষ?":"What’s the occasion?"}</h2><div className="choice-grid">{[["birthday","Birthday"],["anniversary","Anniversary"],["wedding","Wedding"],["party","Friends & family"],["thank-you","A little thank you"],["just-because","Just because"]].map(([v,l])=><button key={v} className={occasion===v?"choice-card selected":"choice-card"} onClick={()=>setOccasion(v)}>{l}</button>)}</div></section>}{step===1&&<section><span className="eyebrow">Question 02 / 03</span><h2>{bn?"কোন স্বাদটি পছন্দ?":"Which flavour sounds lovely?"}</h2><div className="choice-grid">{[["any","Surprise me"],["chocolate","Chocolate"],["vanilla","Vanilla"],["strawberry","Fruit / Strawberry"],["red velvet","Red velvet"],["cupcake","Cupcakes"]].map(([v,l])=><button key={v} className={flavour===v?"choice-card selected":"choice-card"} onClick={()=>setFlavour(v)}>{l}</button>)}</div></section>}{step===2&&<section><span className="eyebrow">Question 03 / 03</span><h2>{bn?"আপনার বাজেট কত?":"What’s your budget?"}</h2><div className="budget-value">৳{budget.toLocaleString("en-BD")}</div><input className="people-slider" type="range" min="500" max="5000" step="100" value={budget} onChange={e=>setBudget(Number(e.target.value))}/><div className="range-labels"><span>৳500</span><span>৳5,000</span></div></section>}<div className="finder-actions">{step<3&&<><button className="btn btn-outline" disabled={step===0} onClick={()=>setStep(s=>s-1)}>Back</button>{step<2?<button className="btn btn-dark" onClick={()=>setStep(s=>s+1)}>Next question <ArrowRight size={16}/></button>:<button className="btn btn-dark" onClick={()=>setStep(3)}>Show my matches <Sparkles size={16}/></button>}</>}</div>{step===3&&<div className="finder-results"><span className="eyebrow">Your sweet shortlist · {occasion.replace("-"," ")}</span><h2>Three cakes to fall for.</h2>{recommendations.length?<div className="product-grid">{recommendations.map((p,i)=><ProductCard key={p._id} product={p} index={i}/>)}</div>:<p>No exact match at this budget. Try increasing your budget or <Link to="/customize">design a custom cake</Link>.</p>}<button className="text-link" onClick={()=>setStep(0)}>Start again</button></div>}</div></main>;
}
