import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["customer", "admin", "coadmin"], default: "customer" },
  phone: { type: String, trim: true, default: "" },
  permissions: { type: [String], default: ["orders", "products", "requests", "gallery", "customers", "finance", "inventory", "delivery", "support", "reports", "appearance"] },
  customerStatus: { type: String, enum: ["active", "vip", "blocked"], default: "active" },
  customerNotes: { type: String, default: "", maxlength: 1000 },
  customerTags: { type: [String], default: [] },
  loyaltyPoints: { type: Number, default: 0, min: 0 }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
