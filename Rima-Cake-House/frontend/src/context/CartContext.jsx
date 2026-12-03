import { createContext, useContext, useEffect, useMemo, useState } from "react";
const CartContext = createContext(null);
const CUSTOM_CAKE_IMAGE = "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80";

function readCart() {
  try { return JSON.parse(localStorage.getItem("rch_cart") || "[]"); }
  catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);
  useEffect(() => localStorage.setItem("rch_cart", JSON.stringify(items)), [items]);
  const add = product => setItems(current => {
    const found = current.find(item => item._id === product._id);
    return found ? current.map(item => item._id === product._id ? { ...item, quantity: Math.min(20, item.quantity + 1) } : item) : [...current, { ...product, quantity: 1 }];
  });
  const addCustom = details => setItems(current => [...current, {
    _id: `custom-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,
    name: `Custom ${details.flavour || "Celebration"} Cake`,
    category: "Custom Cake",
    price: Number(details.estimatedPrice || 0),
    weight: details.size || "1 kg",
    image: CUSTOM_CAKE_IMAGE,
    quantity: 1,
    isCustom: true,
    customDetails: details,
    description: `${details.people} guests · ${details.flavour} · ${details.finish}`
  }]);
  const change = (id, quantity) => setItems(current => current.map(item => item._id === id ? { ...item, quantity: Math.max(1, Math.min(20, quantity)) } : item));
  const remove = id => setItems(current => current.filter(item => item._id !== id));
  const clear = () => setItems([]);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const value = useMemo(() => ({ items, add, addCustom, change, remove, clear, count, subtotal }), [items, count, subtotal]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
