import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
export default function Track() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({ orderNumber:params.get("order")||"", phone:"" });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const submit = async e => { e.preventDefault(); setError(""); setOrder(null); try { const {data} = await api.get(`/orders/track/${encodeURIComponent(form.orderNumber)}?phone=${encodeURIComponent(form.phone)}`); setOrder(data.order); } catch (e) { setError(e.response?.data?.message || "Could not find that order."); } };
  return <main className="page-shell track-page"><div className="page-intro compact"><span className="eyebrow">A little update</span><h1>Track your order</h1><p>Enter the order number and phone number used at checkout.</p></div><form className="track-card" onSubmit={submit}><label>Order number<input required value={form.orderNumber} onChange={e=>setForm({...form,orderNumber:e.target.value})} placeholder="RCH-12345678"/></label><label>Phone number<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="01XXXXXXXXX"/></label><button className="btn btn-dark full">Find my order</button>{error && <p className="error-message">{error}</p>}{order && <div className="track-result"><span className="eyebrow">Order found</span><h3>{order.orderNumber}</h3><p>Status: <b>{order.status.replaceAll("_"," ")}</b></p><p>Payment: <b>{order.paymentStatus.replaceAll("_"," ")}</b></p><p>Total: <b>৳{order.total.toLocaleString("en-BD")}</b></p></div>}</form></main>;
}
