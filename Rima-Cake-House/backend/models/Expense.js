import mongoose from "mongoose";
const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 120 },
  category: { type: String, default: "Other" },
  amount: { type: Number, required: true, min: 0.01 },
  date: { type: Date, default: Date.now },
  note: { type: String, default: "" }
}, { timestamps: true });
export default mongoose.model("Expense", expenseSchema);
