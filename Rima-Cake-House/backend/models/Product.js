import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, default: "", maxlength: 1500 },
  category: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 1 },
  compareAtPrice: { type: Number, default: 0, min: 0 },
  image: { type: String, required: true },
  weight: { type: String, default: "1 kg" },
  isFeatured: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  stock: { type: Number, default: 20, min: 0 },
  tags: [{ type: String }]
}, { timestamps: true });

export default mongoose.model("Product", productSchema);
