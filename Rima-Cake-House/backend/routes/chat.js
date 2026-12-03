import { Router } from "express";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { protect, adminOnly, requirePermission } from "../middleware/auth.js";
import { logActivity, notifyStaff, notifyUser } from "../operations.js";
import { getIO } from "../socket.js";
const router = Router();
router.use(protect);

async function sendMessage({ conversation, sender, content, senderRole, req, res }) {
  const safeContent = String(content || "").trim().slice(0, 2000);
  if (!safeContent) return res.status(400).json({ message: "Please write a message first." });
  const message = await Message.create({
    conversation: conversation._id,
    sender: sender._id,
    senderRole,
    content: safeContent,
    readByCustomer: senderRole === "customer",
    readByAdmin: senderRole !== "customer"
  });
  conversation.lastMessage = safeContent;
  conversation.lastMessageAt = message.createdAt;
  if (senderRole === "customer") conversation.unreadForAdmin += 1;
  else conversation.unreadForCustomer += 1;
  await conversation.save();
  const populated = await Message.findById(message._id).populate("sender", "name role");
  const io = getIO();
  io?.to(`user:${conversation.customer}`).emit("chat:message", { conversationId: String(conversation._id), message: populated });
  io?.to("staff").emit("chat:message", { conversationId: String(conversation._id), message: populated });
  io?.to("staff").emit("chat:conversation", { conversation: await Conversation.findById(conversation._id).populate("customer", "name email phone") });
  if (senderRole === "customer") {
    await notifyStaff(io, { type: "chat", title: "New customer message", message: `${sender.name}: ${safeContent.slice(0, 90)}`, href: "/admin" });
  } else {
    await notifyUser(io, conversation.customer, { type: "chat", title: "New reply from Rima Cake House", message: safeContent.slice(0, 120), href: "/account" });
    await logActivity(req, "Replied to customer chat", "conversation", conversation._id, safeContent.slice(0, 120));
  }
  return res.status(201).json({ message: populated, conversation });
}

router.get("/mine", async (req, res) => {
  if (req.user.role !== "customer") return res.status(403).json({ message: "Customer account required." });
  let conversation = await Conversation.findOne({ customer: req.user._id });
  if (!conversation) conversation = await Conversation.create({ customer: req.user._id });
  const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 }).limit(150).populate("sender", "name role");
  await Message.updateMany({ conversation: conversation._id, senderRole: { $ne: "customer" }, readByCustomer: false }, { $set: { readByCustomer: true } });
  conversation.unreadForCustomer = 0;
  await conversation.save();
  res.json({ conversation, messages });
});
router.post("/mine/messages", async (req, res) => {
  if (req.user.role !== "customer") return res.status(403).json({ message: "Customer account required." });
  let conversation = await Conversation.findOne({ customer: req.user._id });
  if (!conversation) conversation = await Conversation.create({ customer: req.user._id });
  await sendMessage({ conversation, sender: req.user, content: req.body.content, senderRole: "customer", req, res });
});

router.get("/admin/conversations", adminOnly, requirePermission("support"), async (_req, res) => {
  const conversations = await Conversation.find().populate("customer", "name email phone").sort({ lastMessageAt: -1 }).limit(200);
  res.json({ conversations });
});
router.get("/admin/conversations/:id/messages", adminOnly, requirePermission("support"), async (req, res) => {
  const conversation = await Conversation.findById(req.params.id).populate("customer", "name email phone");
  if (!conversation) return res.status(404).json({ message: "Conversation not found." });
  const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 }).limit(200).populate("sender", "name role");
  await Message.updateMany({ conversation: conversation._id, senderRole: "customer", readByAdmin: false }, { $set: { readByAdmin: true } });
  conversation.unreadForAdmin = 0;
  await conversation.save();
  res.json({ conversation, messages });
});
router.post("/admin/conversations/:id/messages", adminOnly, requirePermission("support"), async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) return res.status(404).json({ message: "Conversation not found." });
  await sendMessage({ conversation, sender: req.user, content: req.body.content, senderRole: req.user.role, req, res });
});
router.patch("/admin/conversations/:id/close", adminOnly, requirePermission("support"), async (req, res) => {
  const conversation = await Conversation.findByIdAndUpdate(req.params.id, { status: "closed" }, { new: true });
  if (!conversation) return res.status(404).json({ message: "Conversation not found." });
  await logActivity(req, "Closed customer conversation", "conversation", conversation._id, "Support conversation closed");
  res.json({ conversation });
});
export default router;
