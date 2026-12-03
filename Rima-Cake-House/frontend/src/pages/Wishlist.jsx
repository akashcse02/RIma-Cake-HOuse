import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";

function getSaved() { try { return JSON.parse(localStorage.getItem("rch_wishlist") || "[]"); } catch { return []; } }
export default function Wishlist() {
  const [saved, setSaved] = useState(getSaved);
  const [products, setProducts] = useState([]);
  useEffect(() => { api.get("/products").then(({data}) => setProducts(data.products || [])).catch(() => {}); }, []);
  useEffect(() => { const update = event => setSaved(event.detail || getSaved()); window.addEventListener("rch:wishlist", update); return () => window.removeEventListener("rch:wishlist", update); }, []);
  const favourites = products.filter(product => saved.includes(product._id));
  return <main className="page-shell"><div className="page-intro compact"><span className="eyebrow">Saved with love</span><h1>Your <em>sweet list.</em></h1><p>Keep the cakes you love close for your next celebration.</p></div>{favourites.length ? <div className="product-grid shop-grid">{favourites.map((product,i)=><Reveal key={product._id} delay={i*60}><ProductCard product={product} index={i}/></Reveal>)}</div> : <div className="empty-state"><Heart size={38} color="#bd827b"/><h3>No favourites saved yet.</h3><p>Tap the heart on a cake to save it here.</p><Link className="btn btn-dark" to="/shop">Explore cakes</Link></div>}</main>;
}
