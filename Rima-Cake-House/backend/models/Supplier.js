import mongoose from "mongoose";
const supplierSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  contactPerson: { type: String, default: "", maxlength: 100 },
  phone: { type: String, default: "", maxlength: 30 },
  email: { type: String, default: "", maxlength: 120 },
  address: { type: String, default: "", maxlength: 300 },
  notes: { type: String, default: "", maxlength: 500 },
  active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model("Supplier", supplierSchema);
