import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  orderNumber: { type: String, unique: true, required: true },
  customer: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" }
  },
  delivery: {
    address: { type: String, required: true },
    area: { type: String, required: true },
    date: { type: String, default: "" },
    note: { type: String, default: "" },
    courier: { type: String, default: "" },
    trackingNumber: { type: String, default: "" },
    assignedTo: { type: String, default: "" },
    deliveryStatus: { type: String, enum: ["pending", "assigned", "picked_up", "in_transit", "delivered", "failed"], default: "pending" },
    deliveryNotes: { type: String, default: "" },
    dispatchedAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null }
  },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    weight: { type: String, default: "" },
    customDetails: { type: mongoose.Schema.Types.Mixed, default: null }
  }],
  subtotal: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: ["cod", "bkash", "nagad"], required: true },
  paymentStatus: { type: String, enum: ["unpaid", "payment_pending", "paid", "failed", "refunded"], default: "unpaid" },
  transactionId: { type: String, default: "" },
  status: { type: String, enum: ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"], default: "pending" },
  pointsAwarded: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
