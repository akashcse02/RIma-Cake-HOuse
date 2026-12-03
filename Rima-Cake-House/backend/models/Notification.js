import mongoose from "mongoose";
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  audience: { type: String, enum: ["staff", "customer", "user"], default: "staff", index: true },
  type: { type: String, default: "general", maxlength: 40 },
  title: { type: String, required: true, maxlength: 120 },
  message: { type: String, default: "", maxlength: 500 },
  href: { type: String, default: "" },
  readAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("Notification", notificationSchema);
