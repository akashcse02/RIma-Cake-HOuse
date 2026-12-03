import mongoose from "mongoose";
const giftSchema = new mongoose.Schema({
  slug: { type: String, unique: true, required: true },
  recipientName: { type: String, default: "", maxlength: 80 },
  senderName: { type: String, default: "", maxlength: 80 },
  message: { type: String, required: true, maxlength: 500 },
  photoUrl: { type: String, default: "" },
  musicUrl: { type: String, default: "" },
  anonymous: { type: Boolean, default: false }
}, { timestamps: true });
export default mongoose.model("Gift", giftSchema);
