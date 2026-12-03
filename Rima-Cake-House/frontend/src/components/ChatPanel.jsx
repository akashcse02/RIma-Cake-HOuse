import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { MessageCircle, Send, RefreshCw, UserRound } from "lucide-react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

const socketOrigin = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
const timeLabel = value => value ? new Date(value).toLocaleString([], { dateStyle: "short", timeStyle: "short" }) : "";

export default function ChatPanel({ mode = "customer" }) {
  const { user } = useAuth();
  const isAdmin = mode === "admin";
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const loadConversations = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const { data } = await api.get("/chat/admin/conversations");
      setConversations(data.conversations || []);
      if (!activeId && data.conversations?.length) setActiveId(String(data.conversations[0]._id));
    } catch (err) { setError(err.response?.data?.message || "Could not load support conversations."); }
  }, [isAdmin, activeId]);

  const loadMessages = useCallback(async () => {
    if (!user) return;
    try {
      if (isAdmin) {
        if (!activeId) { setMessages([]); return; }
        const { data } = await api.get(`/chat/admin/conversations/${activeId}/messages`);
        setMessages(data.messages || []);
        setConversations(current => current.map(item => String(item._id) === activeId ? { ...item, unreadForAdmin: 0 } : item));
      } else {
        const { data } = await api.get("/chat/mine");
        setActiveId(String(data.conversation?._id || ""));
        setMessages(data.messages || []);
      }
    } catch (err) { setError(err.response?.data?.message || "Could not load messages."); }
  }, [user, isAdmin, activeId]);

  useEffect(() => {
    if (isAdmin) loadConversations();
    loadMessages();
    const interval = window.setInterval(() => {
      if (isAdmin) loadConversations();
      loadMessages();
    }, 10000);
    return () => window.clearInterval(interval);
  }, [isAdmin, loadConversations, loadMessages]);

  useEffect(() => {
    const token = localStorage.getItem("rch_token");
    if (!token) return undefined;
    const socket = io(socketOrigin, { auth: { token }, transports: ["websocket", "polling"] });
    const onMessage = event => {
      if (!isAdmin || String(event.conversationId) === activeId) {
        setMessages(current => current.some(item => String(item._id) === String(event.message?._id)) ? current : [...current, event.message]);
      }
      if (isAdmin) loadConversations();
    };
    const onConversation = () => loadConversations();
    socket.on("chat:message", onMessage);
    socket.on("chat:conversation", onConversation);
    return () => { socket.off("chat:message", onMessage); socket.off("chat:conversation", onConversation); socket.disconnect(); };
  }, [user?._id, isAdmin, activeId, loadConversations]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages]);

  const send = async event => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;
    setBusy(true); setError("");
    try {
      const url = isAdmin ? `/chat/admin/conversations/${activeId}/messages` : "/chat/mine/messages";
      const { data } = await api.post(url, { content });
      setMessages(current => current.some(item => String(item._id) === String(data.message?._id)) ? current : [...current, data.message]);
      setDraft("");
      if (isAdmin) loadConversations();
    } catch (err) { setError(err.response?.data?.message || "Message could not be sent."); }
    finally { setBusy(false); }
  };

  if (!user) return <div className="chat-empty"><MessageCircle/><h3>Sign in to use Support Chat</h3><p>Your private conversation is only available inside your account.</p></div>;

  const activeConversation = conversations.find(item => String(item._id) === activeId);
  return <div className={`support-chat-layout ${isAdmin ? "support-chat-admin" : "support-chat-customer"}`}>
    {isAdmin && <aside className="support-chat-list"><div className="support-chat-list-head"><div><span className="eyebrow">Customer care</span><h3>Conversations</h3></div><button className="icon-action" onClick={loadConversations} title="Refresh"><RefreshCw size={16}/></button></div>
      {conversations.length ? conversations.map(item => <button key={item._id} className={`support-chat-person ${activeId === String(item._id) ? "active" : ""}`} onClick={() => setActiveId(String(item._id))}><span className="chat-avatar"><UserRound size={17}/></span><span><b>{item.customer?.name || "Customer"}</b><small>{item.lastMessage || "Start a conversation"}</small></span>{item.unreadForAdmin > 0 && <i>{item.unreadForAdmin}</i>}</button>) : <p className="empty-copy">No customer conversations yet.</p>}
    </aside>}
    <section className="support-chat-thread"><header className="support-chat-thread-head"><span className="chat-avatar"><MessageCircle size={17}/></span><div><b>{isAdmin ? (activeConversation?.customer?.name || "Select a customer") : "Rima Cake House Support"}</b><small>{isAdmin ? (activeConversation?.customer?.email || activeConversation?.customer?.phone || "Private customer conversation") : "Private chat with our team"}</small></div><span className="chat-live-label"><i/> Private</span></header>
      <div className="support-chat-messages">{messages.length ? messages.map(message => { const own = String(message.sender?._id || message.sender) === String(user._id || user.id); return <article key={message._id} className={`chat-bubble ${own ? "own" : ""}`}><span>{own ? "You" : (message.sender?.name || (message.senderRole === "customer" ? "Customer" : "Rima Cake House"))}</span><p>{message.content}</p><small>{timeLabel(message.createdAt)}</small></article>; }) : <div className="chat-first-message"><MessageCircle size={30}/><b>{isAdmin ? "Choose a conversation" : "How can we help?"}</b><p>{isAdmin ? "Select a customer from the left to view and reply to messages." : "Send us a message about your order, cake design or any question."}</p></div>}<div ref={endRef}/></div>
      {error && <p className="error-message chat-error">{error}</p>}
      <form className="support-chat-compose" onSubmit={send}><textarea value={draft} onChange={event => setDraft(event.target.value)} placeholder="Write your message…" rows="1" maxLength="2000" disabled={isAdmin && !activeId}/><button className="btn btn-dark" type="submit" disabled={busy || !draft.trim() || (isAdmin && !activeId)}><Send size={15}/><span>Send</span></button></form>
    </section>
  </div>;
}
