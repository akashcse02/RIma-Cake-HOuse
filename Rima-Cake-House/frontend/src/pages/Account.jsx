import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Bell, CakeSlice, CalendarDays, ChevronDown, ClipboardList, Heart, LayoutDashboard, LogOut, MessageCircle, Package, Star, UserRound, X } from "lucide-react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import ChatPanel from "../components/ChatPanel.jsx";
import CustomCake from "./CustomCake.jsx";
import Wishlist from "./Wishlist.jsx";
import Memories from "./Memories.jsx";
import Rewards from "./Rewards.jsx";

const menu = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "tracking", label: "Tracking", icon: ClipboardList },
  { id: "custom", label: "Custom Cake", icon: CakeSlice },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "celebrations", label: "Celebrations", icon: CalendarDays },
  { id: "rewards", label: "Rewards", icon: Star },
  { id: "support", label: "Support Chat", icon: MessageCircle },
  { id: "profile", label: "Profile", icon: UserRound }
];
const money = value => `৳${Number(value || 0).toLocaleString("en-BD")}`;
const socketOrigin = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const statusLabel = value => String(value || "pending").replaceAll("_", " ");

export default function Account() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [active, setActive] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [profile, setProfile] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      const [ordersResult, notificationResult] = await Promise.all([
        api.get("/orders/mine"), api.get("/notifications/mine")
      ]);
      setOrders(ordersResult.data.orders || []);
      setNotifications(notificationResult.data.notifications || []);
    } catch (err) { setError(err.response?.data?.message || "Could not load your account details."); }
  };
  useEffect(() => { if (user) loadDashboard(); }, [user?.id]);
  useEffect(() => {
    const token = localStorage.getItem("rch_token");
    if (!token || !user) return undefined;
    const socket = io(socketOrigin, { auth: { token }, transports: ["websocket", "polling"] });
    const onNotification = notification => setNotifications(current => [notification, ...current.filter(item => String(item._id) !== String(notification._id))].slice(0, 100));
    socket.on("notification:new", onNotification);
    return () => { socket.off("notification:new", onNotification); socket.disconnect(); };
  }, [user?.id]);
  useEffect(() => { setProfile({ name: user?.name || "", phone: user?.phone || "" }); }, [user?.name, user?.phone]);

  const unreadCount = useMemo(() => notifications.filter(item => !item.readAt).length, [notifications]);
  const signOut = () => { logout(); navigate("/"); };
  const openSection = id => { setActive(id); setMobileOpen(false); setNotice(""); setError(""); };
  const saveProfile = async event => {
    event.preventDefault(); setBusy(true); setNotice(""); setError("");
    try {
      const { data } = await api.patch("/auth/me", profile);
      updateUser(data.user);
      setNotice("Your profile has been updated.");
    } catch (err) { setError(err.response?.data?.message || "Could not update your profile."); }
    finally { setBusy(false); }
  };
  const markNotificationRead = async item => {
    if (item.readAt) return;
    try {
      await api.patch(`/notifications/${item._id}/read`);
      setNotifications(current => current.map(row => row._id === item._id ? { ...row, readAt: new Date().toISOString() } : row));
    } catch {}
  };

  if (!user) return <main className="page-shell empty-state"><h1>Your account</h1><p>Please sign in to see your account.</p><Link className="btn btn-dark" to="/login">Sign in</Link></main>;

  const selected = menu.find(item => item.id === active) || menu[0];
  return <main className="page-shell customer-dashboard-page">
    <div className="customer-dashboard-top"><div><span className="eyebrow">Rima Cake House · Customer space</span><h1>Welcome back, <em>{user.name.split(" ")[0]}.</em></h1><p>Your orders, celebrations and conversations in one place.</p></div><div className="customer-dashboard-actions"><ThemeToggle/><Link className="btn btn-outline" to="/"><ArrowRight size={15}/> View Storefront</Link><button className="btn btn-outline" onClick={signOut}><LogOut size={15}/> Sign out</button></div></div>
    <div className="customer-dashboard-layout">
      <aside className={`dashboard-sidebar customer-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="dashboard-sidebar-brand"><span className="dashboard-brand-mark">R</span><div><b>My Dashboard</b><small>Customer account</small></div><button className="sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
        <nav aria-label="Customer dashboard navigation">{menu.map(item => { const Icon = item.icon; return <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => openSection(item.id)}><Icon size={18}/><span>{item.label}</span>{item.id === "support" && <i className="sidebar-menu-dot"/>}</button>; })}</nav>
        <div className="dashboard-sidebar-foot"><span className="dashboard-user-avatar">{user.name?.charAt(0)?.toUpperCase() || "C"}</span><span><b>{user.name}</b><small>{user.email}</small></span></div>
      </aside>
      {mobileOpen && <button className="dashboard-mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close sidebar"/>}
      <section className="dashboard-main-content">
        <div className="dashboard-content-heading"><div><span className="eyebrow">Customer dashboard</span><h2>{selected.label}</h2></div><button className="dashboard-mobile-menu" onClick={() => setMobileOpen(true)}><ChevronDown size={16}/> Menu</button></div>
        {error && <p className="error-message">{error}</p>}{notice && <p className="success-note">{notice}</p>}
        {active === "overview" && <>
          <div className="customer-overview-cards">
            <article><span><Package size={19}/></span><small>Total orders</small><strong>{orders.length}</strong><em>Orders placed with this account</em></article>
            <article><span><Bell size={19}/></span><small>Unread updates</small><strong>{unreadCount}</strong><em>Order and support notifications</em></article>
            <article><span><UserRound size={19}/></span><small>Account</small><strong>{user.name.split(" ")[0]}</strong><em>{user.phone || "Phone not added"}</em></article>
          </div>
          <section className="dashboard-card"><div className="dashboard-card-heading"><div><span className="eyebrow">Latest activity</span><h3>Recent orders</h3></div><button className="text-link" onClick={() => openSection("orders")}>View all <ArrowRight size={14}/></button></div>
            {orders.slice(0, 3).length ? orders.slice(0, 3).map(order => <div className="customer-order-row" key={order._id}><div><b>{order.orderNumber}</b><small>{new Date(order.createdAt).toLocaleDateString()}</small></div><div><strong>{money(order.total)}</strong><small>{statusLabel(order.status)}</small></div><button className="btn btn-outline" onClick={() => openSection("tracking")}>Track</button></div>) : <div className="dashboard-empty"><Package size={28}/><b>No orders yet</b><p>Your first celebration is waiting to happen.</p><Link className="btn btn-dark" to="/shop">Explore cakes</Link></div>}
          </section>
          <section className="dashboard-card"><div className="dashboard-card-heading"><div><span className="eyebrow">Account updates</span><h3>Notifications</h3></div><button className="text-link" onClick={loadDashboard}>Refresh <ArrowRight size={14}/></button></div>
            {notifications.slice(0, 5).length ? notifications.slice(0, 5).map(item => <button className={`dashboard-notification ${item.readAt ? "read" : "unread"}`} key={item._id} onClick={() => markNotificationRead(item)}><span><b>{item.title}</b><small>{item.message}</small></span><time>{new Date(item.createdAt).toLocaleDateString()}</time></button>) : <p className="empty-copy">No notifications yet.</p>}
          </section>
        </>}
        {active === "orders" && <section className="dashboard-card"><div className="dashboard-card-heading"><div><span className="eyebrow">Order history</span><h3>All your orders</h3></div><Link to="/shop" className="text-link">Shop cakes <ArrowRight size={14}/></Link></div>{orders.length ? <div className="customer-orders-list">{orders.map(order => <article className="customer-order-row" key={order._id}><div><b>{order.orderNumber}</b><small>{new Date(order.createdAt).toLocaleString()}</small><small>{order.items?.length || 0} item(s)</small></div><div><strong>{money(order.total)}</strong><small>Payment: {statusLabel(order.paymentStatus)}</small></div><span className={`status-pill status-${order.status}`}>{statusLabel(order.status)}</span><button className="btn btn-outline" onClick={() => openSection("tracking")}>Track order</button></article>)}</div> : <div className="dashboard-empty"><Package size={28}/><b>No orders yet</b><Link to="/shop" className="btn btn-dark">Explore cakes</Link></div>}</section>}
        {active === "tracking" && <section className="dashboard-card"><div className="dashboard-card-heading"><div><span className="eyebrow">Order progress</span><h3>Track your orders</h3></div><Link to="/track" className="text-link">Track by order number <ArrowRight size={14}/></Link></div>{orders.length ? orders.map(order => <article className="tracking-order-card" key={order._id}><div className="tracking-order-head"><div><b>{order.orderNumber}</b><small>{new Date(order.createdAt).toLocaleDateString()}</small></div><span className={`status-pill status-${order.status}`}>{statusLabel(order.status)}</span></div><div className="tracking-progress"><span className={order.status !== "pending" ? "done" : "current"}>Received</span><span className={["confirmed","preparing","ready","out_for_delivery","delivered"].includes(order.status) ? "done" : ""}>Confirmed</span><span className={["ready","out_for_delivery","delivered"].includes(order.status) ? "done" : ""}>Prepared</span><span className={order.status === "delivered" ? "done" : ""}>Delivered</span></div><p>Payment: {statusLabel(order.paymentStatus)} · Delivery: {statusLabel(order.delivery?.deliveryStatus || order.status)}</p>{order.delivery?.trackingNumber && <small>Tracking number: {order.delivery.trackingNumber}</small>}</article>) : <p className="empty-copy">Your order tracking will appear here after you place an order.</p>}</section>}
        {active === "custom" && <div className="dashboard-embedded-page"><CustomCake/></div>}
        {active === "wishlist" && <div className="dashboard-embedded-page"><Wishlist/></div>}
        {active === "celebrations" && <div className="dashboard-embedded-page"><Memories/></div>}
        {active === "rewards" && <div className="dashboard-embedded-page"><Rewards/></div>}
        {active === "support" && <section className="dashboard-card"><div className="dashboard-card-heading"><div><span className="eyebrow">Private customer support</span><h3>Chat with our team</h3><p>Only you and authorized Rima Cake House staff can see this conversation.</p></div></div><ChatPanel mode="customer"/></section>}
        {active === "profile" && <section className="dashboard-card"><div className="dashboard-card-heading"><div><span className="eyebrow">Your information</span><h3>Profile settings</h3><p>Update your name and contact number.</p></div></div><form className="dashboard-profile-form" onSubmit={saveProfile}><label>Full name<input required value={profile.name} onChange={event => setProfile(value => ({ ...value, name: event.target.value }))}/></label><label>Email address<input value={user.email || ""} readOnly disabled/></label><label>Phone number<input value={profile.phone} onChange={event => setProfile(value => ({ ...value, phone: event.target.value }))} placeholder="01XXXXXXXXX"/></label><button className="btn btn-dark" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button></form></section>}
      </section>
    </div>
  </main>;
}
