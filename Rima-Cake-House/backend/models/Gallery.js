import mongoose from "mongoose";
const gallerySchema = new mongoose.Schema({
  name: { type: String, default: "Customer", maxlength: 80 },
  imageData: { type: String, required: true },
  approved: { type: Boolean, default: false }
}, { timestamps: true });
export default mongoose.model("Gallery", gallerySchema);
