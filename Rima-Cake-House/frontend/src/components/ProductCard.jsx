import { Heart, Plus, Eye, X, Minus } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext.jsx";

function readWishlist() {
  try { return JSON.parse(localStorage.getItem("rch_wishlist") || "[]"); }
  catch { return []; }
}

export default function ProductCard({ product, index = 0 }) {
  const { add } = useCart();
  const [wishlist, setWishlist] = useState(readWishlist);
  const [quickView, setQuickView] = useState(false);
  const [added, setAdded] = useState(false);
  const liked = wishlist.includes(product._id);

  useEffect(() => { localStorage.setItem("rch_wishlist", JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => {
    if (!quickView) return;
    const close = event => { if (event.key === "Escape") setQuickView(false); };
    document.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", close); document.body.style.overflow = ""; };
  }, [quickView]);

  const toggleWish = () => {
    const next = liked ? wishlist.filter(id => id !== product._id) : [...wishlist, product._id];
    setWishlist(next);
    window.dispatchEvent(new CustomEvent("rch:wishlist", { detail: next }));
  };
  const handleAdd = () => {
    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };
  const handleTilt = event => {
    if (event.pointerType !== "mouse" || document.documentElement.classList.contains("motion-lite") || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--tilt-x", `${-y * 7}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${x * 8}deg`);
    event.currentTarget.style.setProperty("--shine-x", `${(x + 0.5) * 100}%`);
    event.currentTarget.style.setProperty("--shine-y", `${(y + 0.5) * 100}%`);
  };
  const resetTilt = event => {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };

  return <>
    <article className="product-card" style={{ "--card-delay": `${Math.min(index * 65, 260)}ms` }} onPointerMove={handleTilt} onPointerLeave={resetTilt}>
      <div className="product-card-inner">
        <div className="product-image-wrap">
          <img src={product.image} alt={product.name} loading="lazy" decoding="async" onError={e => { e.currentTarget.src = "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80"; }}/>
          {product.isFeatured && <span className="product-tag">Customer favourite</span>}
          <button className={liked ? "wish active" : "wish"} onClick={toggleWish} aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}><Heart size={18} fill={liked ? "currentColor" : "none"}/></button>
          <div className="product-hover-actions">
            <button onClick={() => setQuickView(true)}><Eye size={16}/> Quick view</button>
            <button onClick={handleAdd}><Plus size={16}/> {added ? "Added!" : "Add to bag"}</button>
          </div>
          <span className="image-glint" aria-hidden="true"/>
        </div>
        <div className="product-info"><div><span className="eyebrow">{product.category}</span><h3>{product.name}</h3><span className="weight">{product.weight}</span></div><strong>৳{Number(product.price).toLocaleString("en-BD")}</strong></div>
      </div>
    </article>
    {quickView && <div className="quickview-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setQuickView(false); }}>
      <section className="quickview-modal" role="dialog" aria-modal="true" aria-label={`Quick view ${product.name}`}>
        <button className="quickview-close" onClick={() => setQuickView(false)} aria-label="Close quick view"><X/></button>
        <div className="quickview-image"><img src={product.image} alt={product.name} loading="lazy" decoding="async"/></div>
        <div className="quickview-copy"><span className="eyebrow">{product.category}</span><h2>{product.name}</h2><b className="quickview-price">৳{Number(product.price).toLocaleString("en-BD")}</b><p>{product.description || "A freshly prepared Rima Cake House favourite, made with care for your special moments."}</p><span className="weight">Size: {product.weight}</span><button className="btn btn-dark full" onClick={() => { handleAdd(); setQuickView(false); }}><Plus size={17}/> Add to bag</button></div>
      </section>
    </div>}
  </>;
}
