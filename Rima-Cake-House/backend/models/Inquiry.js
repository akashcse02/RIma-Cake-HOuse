import mongoose from "mongoose";
const inquirySchema = new mongoose.Schema({
  kind: { type: String, enum: ["subscription", "corporate"], default: "subscription" },
  name: { type: String, required: true, maxlength: 100 },
  phone: { type: String, required: true, maxlength: 30 },
  email: { type: String, default: "" },
  type: { type: String, default: "" },
  quantity: { type: String, default: "" },
  details: { type: String, default: "", maxlength: 1500 },
  status: { type: String, enum: ["new", "contacted", "closed"], default: "new" }
}, { timestamps: true });
export default mongoose.model("Inquiry", inquirySchema);
