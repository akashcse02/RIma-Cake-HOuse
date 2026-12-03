import mongoose from "mongoose";
const conversationSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  lastMessage: { type: String, default: "" },
  lastMessageAt: { type: Date, default: Date.now, index: true },
  unreadForCustomer: { type: Number, default: 0 },
  unreadForAdmin: { type: Number, default: 0 },
  status: { type: String, enum: ["open", "closed"], default: "open" }
}, { timestamps: true });
export default mongoose.model("Conversation", conversationSchema);
