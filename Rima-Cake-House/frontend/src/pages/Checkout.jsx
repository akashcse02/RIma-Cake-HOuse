import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:"", phone:"", email:"", address:"", area:"", date:"", note:"", paymentMethod:"cod", transactionId:"" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);
  useEffect(() => { if (user) setForm(current => ({ ...current, name: current.name || user.name || "", phone: current.phone || user.phone || "", email: current.email || user.email || "" })); }, [user]);
  const set = e => setForm({ ...form, [e.target.name]: e.target.value });
  const total = subtotal + 60;
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const { data } = await api.post("/orders", {
        customer: { name:form.name, phone:form.phone, email:form.email },
        delivery: { address:form.address, area:form.area, date:form.date, note:form.note },
        items: items.map(i => i.isCustom ? ({ isCustom:true, customDetails:i.customDetails, quantity:i.quantity }) : ({ productId:i._id, quantity:i.quantity })),
        paymentMethod: form.paymentMethod, transactionId:form.transactionId
      });
      clear(); setPlaced(data.order);
    } catch (err) { setError(err.response?.data?.message || "We could not connect to the order service. Please check that the backend is running."); }
    finally { setBusy(false); }
  };
  if (placed) return <main className="page-shell success-state"><CheckCircle2 size={54}/><span className="eyebrow">Order received</span><h1>Thank you for<br/><em>choosing Rima Cake.</em></h1><p>Your order number is <b>{placed.orderNumber}</b>.</p><p>We will contact you to confirm your order and local delivery details.</p><p>Keep your order number safe, or <Link to="/track">track your order here</Link>.</p><div className="success-total">Order total <b>৳{placed.total.toLocaleString("en-BD")}</b></div><button className="btn btn-dark" onClick={() => navigate("/")}>Back to home</button></main>;
  if (!items.length) return <main className="page-shell empty-state"><h1>Your bag is empty.</h1><button className="btn btn-dark" onClick={() => navigate("/shop")}>Browse cakes</button></main>;
  return <main className="page-shell"><div className="page-intro compact"><span className="eyebrow">Almost yours</span><h1>Checkout</h1><p>Tell us where to deliver your sweetness.</p></div><form className="checkout-layout" onSubmit={submit}><div className="form-card"><h2>Contact details</h2><div className="form-grid"><label>Full name<input name="name" required value={form.name} onChange={set} placeholder="Your name"/></label><label>Phone number<input name="phone" required value={form.phone} onChange={set} placeholder="01XXXXXXXXX"/></label><label className="wide">Email (optional)<input name="email" type="email" value={form.email} onChange={set} placeholder="you@example.com"/></label></div><h2>Delivery details</h2><div className="form-grid"><label className="wide">Full delivery address<textarea name="address" required value={form.address} onChange={set} placeholder="House, road, landmark..."/></label><label>Local area<input name="area" required value={form.area} onChange={set} placeholder="Your area"/></label><label>Preferred date<input name="date" type="date" min={new Date().toISOString().slice(0,10)} value={form.date} onChange={set}/></label><label className="wide">Order note (optional)<textarea name="note" value={form.note} onChange={set} placeholder="Cake message, design request or delivery note..."/></label></div><h2>Payment method</h2><div className="payment-options"><label className={form.paymentMethod==="cod"?"payment-option chosen":"payment-option"}><input type="radio" name="paymentMethod" value="cod" checked={form.paymentMethod==="cod"} onChange={set}/><span><b>Cash on Delivery</b><small>Pay when your cake arrives.</small></span></label><label className={form.paymentMethod==="bkash"?"payment-option chosen":"payment-option"}><input type="radio" name="paymentMethod" value="bkash" checked={form.paymentMethod==="bkash"} onChange={set}/><span><b>bKash</b><small>Payment reference required.</small></span></label><label className={form.paymentMethod==="nagad"?"payment-option chosen":"payment-option"}><input type="radio" name="paymentMethod" value="nagad" checked={form.paymentMethod==="nagad"} onChange={set}/><span><b>Nagad</b><small>Payment reference required.</small></span></label></div>{form.paymentMethod!=="cod" && <label className="transaction-field">Transaction ID / reference<input name="transactionId" value={form.transactionId} onChange={set} required placeholder="Enter payment reference"/><small>Online gateway checkout is not active yet. Do not send money until the shop provides verified merchant payment instructions.</small></label>}{error && <p className="error-message">{error}</p>}<button className="btn btn-dark full" disabled={busy}>{busy ? "Placing order..." : "Place my order"}</button></div><aside className="summary-card"><h3>Your order</h3>{items.map(i => <div key={i._id}><span>{i.name} × {i.quantity}</span><b>৳{(i.price*i.quantity).toLocaleString("en-BD")}</b></div>)}<div><span>Delivery</span><b>৳60</b></div><div className="summary-total"><span>Total</span><b>৳{total.toLocaleString("en-BD")}</b></div></aside></form></main>;
}
