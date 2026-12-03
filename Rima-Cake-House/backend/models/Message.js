import mongoose from "mongoose";
const messageSchema = new mongoose.Schema({
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  senderRole: { type: String, enum: ["customer", "admin", "coadmin"], required: true },
  content: { type: String, required: true, trim: true, maxlength: 2000 },
  readByCustomer: { type: Boolean, default: false },
  readByAdmin: { type: Boolean, default: false }
}, { timestamps: true });
messageSchema.index({ conversation: 1, createdAt: 1 });
export default mongoose.model("Message", messageSchema);
