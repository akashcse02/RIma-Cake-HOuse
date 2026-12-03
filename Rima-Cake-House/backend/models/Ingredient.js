import mongoose from "mongoose";
const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, default: "General", maxlength: 60 },
  unit: { type: String, default: "kg", maxlength: 20 },
  currentStock: { type: Number, default: 0, min: 0 },
  minimumStock: { type: Number, default: 0, min: 0 },
  unitCost: { type: Number, default: 0, min: 0 },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", default: null },
  notes: { type: String, default: "", maxlength: 500 }
}, { timestamps: true });
export default mongoose.model("Ingredient", ingredientSchema);
