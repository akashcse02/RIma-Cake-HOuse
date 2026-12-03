import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";

const fallback = [
  { _id:"a", name:"Classic Chocolate Truffle", category:"Chocolate", price:1250, weight:"1 kg", image:"https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85", isFeatured:true },
  { _id:"b", name:"Strawberry Dream", category:"Fruit Cakes", price:1450, weight:"1 kg", image:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=85", isFeatured:true },
  { _id:"c", name:"Vanilla Cloud", category:"Classic", price:1100, weight:"1 kg", image:"https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=85" },
  { _id:"d", name:"Mini Cupcake Box", category:"Cupcakes", price:650, weight:"6 pieces", image:"https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=900&q=85" }
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(fallback);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(params.get("category") || "All");
  const [sort, setSort] = useState("featured");
  useEffect(() => { api.get("/products").then(({data}) => { if (data.products?.length) setProducts(data.products); }).catch(() => {}); }, []);
  useEffect(() => { setCategory(params.get("category") || "All"); }, [params]);
  const categories = ["All", ...new Set(products.map(p => p.category))];
  const shown = useMemo(() => {
    const result = products.filter(p => (category === "All" || p.category.toLowerCase().includes(category.toLowerCase())) && p.name.toLowerCase().includes(search.toLowerCase()));
    if (sort === "price-low") result.sort((a,b) => a.price-b.price);
    if (sort === "price-high") result.sort((a,b) => b.price-a.price);
    if (sort === "name") result.sort((a,b) => a.name.localeCompare(b.name));
    if (sort === "featured") result.sort((a,b) => Number(b.isFeatured)-Number(a.isFeatured));
    return result;
  }, [products, category, search, sort]);
  return <main className="page-shell shop-page"><div className="shop-hero"><span className="eyebrow">The Rima Cake collection</span><h1>A little something<br/><em>for every occasion.</em></h1><p>Find your new favourite, freshly made with love.</p><div className="shop-hero-spark">✦</div></div>
    <div className="shop-toolbar"><label className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your favourite cake..."/></label><label className="sort-select"><SlidersHorizontal size={16}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name A–Z</option></select></label><span>{shown.length} sweet finds</span></div>
    <div className="category-filters">{categories.map(c => <button key={c} className={category === c ? "filter-chip selected" : "filter-chip"} onClick={() => {setCategory(c); setParams(c === "All" ? {} : {category:c});}}>{c}</button>)}</div>
    {shown.length ? <div className="product-grid shop-grid">{shown.map((p,i) => <Reveal key={p._id} delay={(i%4)*55}><ProductCard product={p} index={i}/></Reveal>)}</div> : <div className="empty-state"><h3>No cakes found just yet.</h3><p>Try another search or category.</p></div>}
  </main>;
}
