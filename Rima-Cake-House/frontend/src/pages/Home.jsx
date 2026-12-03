import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowRight, CakeSlice, Gift, Heart, Sparkles, Star, ChevronLeft, ChevronRight, Truck, ChefHat, BadgeCheck } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api";
import Reveal from "../components/Reveal";
const ProductCarousel = lazy(() => import("../components/ProductCarousel.jsx"));
import { useStorefrontSettings } from "../context/StorefrontSettingsContext.jsx";

const fallback = [
  { _id:"a", name:"Classic Chocolate Truffle", category:"Chocolate", price:1250, weight:"1 kg", image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=760&q=76", isFeatured:true, description:"Rich chocolate layers with a silky ganache finish." },
  { _id:"b", name:"Strawberry Dream", category:"Fruit Cakes", price:1450, weight:"1 kg", image:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=760&q=76", isFeatured:true, description:"A delicate celebration cake with strawberry-inspired cream." },
  { _id:"c", name:"Vanilla Cloud", category:"Classic", price:1100, weight:"1 kg", image:"https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=760&q=76", description:"Light vanilla sponge with soft, smooth cream." },
  { _id:"d", name:"Mini Cupcake Box", category:"Cupcakes", price:650, weight:"6 pieces", image:"https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=760&q=76", description:"A little box of joy for sharing." }
];

const defaultSlides = [
  { kicker:"A little sweetness goes a long way", title:"Made with love.", accent:"Remembered forever.", text:"Thoughtfully handcrafted cakes for birthdays, celebrations and all the beautiful in-between moments.", image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=78", label:"THE CELEBRATION EDIT", button:"Explore cakes" },
  { kicker:"Make the moment delicious", title:"Celebrate in", accent:"your own style.", text:"From timeless favourites to statement centrepieces, find a cake that feels like your celebration.", image:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=78", label:"SWEET MOMENTS", button:"Find your cake" },
  { kicker:"Little details. Lovely memories.", title:"A beautiful cake", accent:"for every story.", text:"Choose your favourite flavours and let Rima Cake House add a little extra sweetness.", image:"https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=78", label:"MADE FOR YOU", button:"Shop collection" }
];

const categories = [
  { name:"Classic Cakes", query:"Classic", sub:"Make a wish", image:"https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=560&q=74", icon:Gift },
  { name:"Chocolate Cakes", query:"Chocolate", sub:"A rich little treat", image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=560&q=74", icon:CakeSlice },
  { name:"Fruit Cakes", query:"Fruit Cakes", sub:"A fruity little celebration", image:"https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=560&q=74", icon:Heart },
  { name:"Cupcakes", query:"Cupcakes", sub:"Small bites, big joy", image:"https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=560&q=74", icon:Sparkles }
];

function Hero({ slides: customSlides = [] }) {
  const slideList = customSlides?.length ? customSlides : defaultSlides;
  const [active, setActive] = useState(0);
  const heroRef = useRef(null);
  const slide = slideList[active % slideList.length];
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-lite") || document.hidden) return;
    const timer = window.setInterval(() => setActive(value => (value + 1) % slideList.length), 8000);
    return () => window.clearInterval(timer);
  }, [slideList.length]);
  const move = event => {
    if (event.pointerType === "touch" || document.documentElement.classList.contains("motion-lite") || !heroRef.current || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    heroRef.current.style.setProperty("--hero-x", `${x * 15}px`);
    heroRef.current.style.setProperty("--hero-y", `${y * 12}px`);
  };
  const reset = () => { if (heroRef.current) { heroRef.current.style.setProperty("--hero-x", "0px"); heroRef.current.style.setProperty("--hero-y", "0px"); } };
  return <section className="hero" ref={heroRef} onPointerMove={move} onPointerLeave={reset}>
    <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-spark spark-one">✦</div><div className="hero-spark spark-two">✧</div><div className="hero-spark spark-three">✦</div>
    <div className="hero-copy" key={active}>
      <span className="eyebrow hero-kicker">{slide.kicker}</span>
      <h1>{slide.title}<br/><em>{slide.accent}</em></h1>
      <p>{slide.text}</p>
      <div className="hero-actions"><Link className="btn btn-cherry" to="/shop">{slide.button} <ArrowRight size={17}/></Link><Link className="text-link" to="/about">Our story</Link></div>
      <div className="hero-note"><span>✦</span> Freshly made for your special day</div>
    </div>
    <div className="hero-visual" key={`visual-${active}`}>
      <div className="hero-image-frame"><img src={slide.image} alt="Rima Cake House celebration cake" loading="eager" fetchPriority="high" decoding="async"/><div className="hero-image-shade"/></div>
      <div className="hero-sticker"><span>BAKED</span><b>with love</b><span>✦ EVERY DAY ✦</span></div>
      <div className="hero-floating-note"><Sparkles size={15}/><span>{slide.label}</span></div>
    </div>
    <div className="hero-controls"><button onClick={() => setActive((active + slideList.length - 1) % slideList.length)} aria-label="Previous slide"><ChevronLeft/></button><div className="hero-dots">{slideList.map((item, i) => <button key={item.label} className={i === active % slideList.length ? "active" : ""} onClick={() => setActive(i)} aria-label={`Go to slide ${i+1}`}/>)}</div><button onClick={() => setActive((active + 1) % slideList.length)} aria-label="Next slide"><ChevronRight/></button></div>
  </section>;
}

export default function Home() {
  const [products, setProducts] = useState(fallback);
  const { settings } = useStorefrontSettings();
  useEffect(() => { api.get("/products").then(({data}) => { if (data.products?.length) setProducts(data.products); }).catch(() => {}); }, []);
  const featured = products.filter(p => p.isFeatured).slice(0,4);
  const shown = featured.length ? featured : products.slice(0,4);
  return <main>
    <Hero slides={settings.heroSlides}/>
    <section className="category-section section-pad">
      <Reveal><div className="section-heading centered"><span className="eyebrow">Find your kind of sweet</span><h2>Something for every <em>celebration.</em></h2><p>Thoughtfully made treats for the moments worth remembering.</p></div></Reveal>
      <div className="category-grid">{categories.map((cat, i) => { const Icon = cat.icon; return <Reveal key={cat.name} delay={i*80}><Link className="category-card" to={`/shop?category=${encodeURIComponent(cat.query)}`}><div className="category-image"><img src={cat.image} alt={cat.name} loading="lazy" decoding="async"/><span className="category-icon"><Icon size={18}/></span></div><div className="category-info"><div><h3>{cat.name}</h3><span>{cat.sub}</span></div><ArrowRight size={18}/></div></Link></Reveal>; })}</div>
    </section>
    <section className="section-pad favourites-section">
      <Reveal><div className="section-heading"><div><span className="eyebrow">Loved at first bite</span><h2>Customer <em>favourites.</em></h2><p>A few sweet reasons to celebrate today.</p></div><Link className="text-link" to="/shop">View all cakes <ArrowRight size={16}/></Link></div></Reveal>
      <Suspense fallback={<div className="carousel-loading">Loading cake collection…</div>}><ProductCarousel products={shown}/></Suspense>
    </section>
    <section className="fresh-banner">
      <div className="fresh-banner-deco">✦</div><div className="fresh-banner-image"><img src="https://images.unsplash.com/photo-1557925923-cd4648e211a0?auto=format&fit=crop&w=850&q=78" alt="Fresh cake decoration" loading="lazy" decoding="async"/></div>
      <Reveal direction="right"><div className="fresh-banner-copy"><span className="eyebrow">A little Rima Cake ritual</span><h2>Freshly made.<br/><em>Lovingly finished.</em></h2><p>From the first swirl of frosting to the final finishing touch, every detail is part of the celebration.</p><div className="fresh-perks"><span><ChefHat size={18}/> Made with care</span><span><BadgeCheck size={18}/> Thoughtful details</span><span><Truck size={18}/> Local delivery</span></div><Link className="btn btn-dark" to="/about">Discover our story <ArrowRight size={16}/></Link></div></Reveal>
    </section>
    <section className="section-pad best-section">
      <Reveal><div className="section-heading"><div><span className="eyebrow">The sweet shortlist</span><h2>More to <em>adore.</em></h2><p>Explore the treats made for your next happy occasion.</p></div><Link className="text-link" to="/shop">Shop the collection <ArrowRight size={16}/></Link></div></Reveal>
      <div className="mini-feature-grid"><Reveal direction="left"><Link to="/shop" className="mini-feature mini-feature-large"><img src="https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=850&q=78" alt="Birthday celebration cake" loading="lazy" decoding="async"/><span className="mini-feature-label">THE BIRTHDAY EDIT</span><span className="mini-feature-title">Make a wish.<br/><em>Make it sweet.</em></span><span className="mini-feature-link">Explore birthday cakes <ArrowRight size={16}/></span></Link></Reveal><Reveal direction="right"><Link to="/shop" className="mini-feature mini-feature-small"><img src="https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=760&q=76" alt="Cupcakes" loading="lazy" decoding="async"/><span className="mini-feature-label">LITTLE TREATS</span><span className="mini-feature-title">Small bites,<br/><em>big smiles.</em></span><span className="mini-feature-link">Explore cupcakes <ArrowRight size={16}/></span></Link></Reveal></div>
    </section>
    <section className="section-pad new-arrivals-section">
      <Reveal><div className="section-heading"><div><span className="eyebrow">Just out of the kitchen</span><h2>New <em>arrivals.</em></h2><p>Fresh inspiration for your next celebration.</p></div><Link className="text-link" to="/shop">Discover more <ArrowRight size={16}/></Link></div></Reveal>
      <Suspense fallback={<div className="carousel-loading">Loading new arrivals…</div>}><ProductCarousel products={products.slice(-6).reverse()}/></Suspense>
    </section>
    <section className="custom-cta"><div className="custom-cta-pattern">✧　✦　✧</div><Reveal><span className="eyebrow light">Dream it. We'll bake it.</span><h2>A cake as unique<br/>as <em>your celebration.</em></h2><p>Have a design in mind? Share your inspiration and let's create something lovely together.</p><Link to="/customize" className="btn btn-light">Design your cake <ArrowRight size={17}/></Link></Reveal></section>
    <section className="promise-row section-pad"><Reveal><div><span className="promise-icon"><ChefHat/></span><b>01</b><h3>Made with care</h3><p>Prepared thoughtfully for your order.</p></div></Reveal><Reveal delay={90}><div><span className="promise-icon"><Star/></span><b>02</b><h3>Beautiful details</h3><p>Finishing touches that make it yours.</p></div></Reveal><Reveal delay={180}><div><span className="promise-icon"><Truck/></span><b>03</b><h3>Local delivery</h3><p>Sweetness delivered in our service area.</p></div></Reveal></section>
    <section className="gallery-section section-pad"><Reveal><div className="section-heading centered"><span className="eyebrow">A little eye candy</span><h2>Made to be <em>shared.</em></h2><p>Follow along for fresh inspiration and new creations.</p></div></Reveal><div className="gallery-grid">{["photo-1488477181946-6428a0291777","photo-1551024506-0dccd828d307","photo-1578985545062-69928b1d9587","photo-1519869325930-281384150729","photo-1565958011703-44f9829ba187"].map((id,i)=><Reveal key={id} delay={i*55}><div className="gallery-tile"><img src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=560&q=72`} alt={`Rima Cake inspiration ${i+1}`} loading="lazy" decoding="async"/><span>Rima Cake House ✦</span></div></Reveal>)}</div></section>
  </main>;
}
