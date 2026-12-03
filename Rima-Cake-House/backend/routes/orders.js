import { Router } from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { protect, optionalProtect, adminOnly, requirePermission } from "../middleware/auth.js";
import { logActivity, notifyStaff, notifyUser } from "../operations.js";
import { getIO } from "../socket.js";

const router = Router();
const DELIVERY_FEE = 60;

async function awardLoyaltyPoints(order) {
  if (!order?.user || order.status !== "delivered" || order.paymentStatus !== "paid") return 0;
  const claimed = await Order.findOneAndUpdate({ _id: order._id, pointsAwarded: { $ne: true } }, { $set: { pointsAwarded: true } }, { new: true });
  if (!claimed) return 0;
  const points = Math.floor(Number(claimed.total || 0) / 10);
  if (points > 0) {
    const updatedCustomer = await User.findOneAndUpdate({ _id: claimed.user, role: "customer" }, { $inc: { loyaltyPoints: points } });
    if (updatedCustomer) await notifyUser(getIO(), claimed.user, { type: "rewards", title: "Loyalty points earned", message: `${points} points added for completed order ${claimed.orderNumber}.`, href: "/account" });
  }
  return points;
}

router.post("/", optionalProtect, async (req, res) => {
  try {
    const { customer, delivery, items, paymentMethod, transactionId = "" } = req.body;
    if (!customer?.name || !customer?.phone || !delivery?.address || !delivery?.area || !Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: "Please complete your contact, delivery and cart details." });
    }
    if (!["cod", "bkash", "nagad"].includes(paymentMethod)) return res.status(400).json({ message: "Invalid payment method." });

    const orderItems = [];
    const customBasePrices = { "0.5 kg": 750, "1 kg": 1350, "1.5 kg": 1950, "2 kg": 2550 };
    const flavourExtras = { Chocolate: 0, Vanilla: 0, "Red Velvet": 150, Butterscotch: 100, Lemon: 100 };
    const finishExtras = { "Classic cream": 0, "Floral piping": 180, "Premium fondant": 350, "Photo / printed topper": 250 };
    for (const item of items) {
      const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      if (item.isCustom) {
        const details = item.customDetails || {};
        const base = customBasePrices[details.size];
        const flavourExtra = flavourExtras[details.flavour];
        const finishExtra = finishExtras[details.finish];
        if (!base || flavourExtra === undefined || finishExtra === undefined) {
          return res.status(400).json({ message: "The custom cake details are incomplete. Please design it again." });
        }
        const safeDetails = {
          people: Math.max(2, Math.min(30, Number(details.people) || 2)),
          size: details.size, flavour: details.flavour, finish: details.finish,
          message: String(details.message || "").slice(0, 42),
          colour: /^#[0-9a-f]{6}$/i.test(details.colour || "") ? details.colour : "#f4c8c2",
          note: String(details.note || "").slice(0, 500)
        };
        orderItems.push({ product: null, name: `Custom ${safeDetails.flavour} Cake`, image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80", quantity, unitPrice: base + flavourExtra + finishExtra, weight: safeDetails.size, customDetails: safeDetails });
        continue;
      }
      const product = await Product.findById(item.productId);
      if (!product || !product.isAvailable || product.stock < quantity) {
        return res.status(400).json({ message: `${product?.name || "A selected cake"} is currently unavailable in that quantity.` });
      }
      orderItems.push({ product: product._id, name: product.name, image: product.image, quantity, unitPrice: product.price, weight: product.weight });
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const total = subtotal + DELIVERY_FEE;
    const orderNumber = "RCH-" + Date.now().toString().slice(-8);
    const order = await Order.create({
      orderNumber, user: req.user?._id || null, customer, delivery, items: orderItems, subtotal,
      deliveryFee: DELIVERY_FEE, total, paymentMethod,
      transactionId: transactionId.trim(),
      paymentStatus: paymentMethod === "cod" ? "unpaid" : "payment_pending"
    });
    await notifyStaff(getIO(), { type: "order", title: "New order received", message: `${order.orderNumber} · ${customer.name} · ৳${order.total}`, href: "/admin" });
    if (req.user?._id) await notifyUser(getIO(), req.user._id, { type: "order", title: "Your order was placed", message: `${order.orderNumber} has been received.`, href: "/account" });
    res.status(201).json({ order: { orderNumber: order.orderNumber, total: order.total, status: order.status, paymentStatus: order.paymentStatus } });
  } catch (error) {
    res.status(500).json({ message: "Could not place your order. Please try again." });
  }
});

router.get("/mine", protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100).select("orderNumber status paymentStatus total createdAt items delivery subtotal deliveryFee paymentMethod");
  res.json({ orders });
});

router.get("/track/:orderNumber", async (req, res) => {
  const phone = req.query.phone?.trim();
  if (!phone) return res.status(400).json({ message: "Phone number is required." });
  const order = await Order.findOne({ orderNumber: req.params.orderNumber, "customer.phone": phone }).select("orderNumber status paymentStatus total createdAt items");
  if (!order) return res.status(404).json({ message: "No matching order found." });
  res.json({ order });
});

router.get("/admin/all", protect, adminOnly, requirePermission(["orders", "delivery"]), async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(250);
  res.json({ orders });
});

router.patch("/admin/:id", protect, adminOnly, requirePermission("orders"), async (req, res) => {
  const allowed = ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"];
  const { status, paymentStatus } = req.body;
  const updates = {};
  if (status && allowed.includes(status)) updates.status = status;
  if (paymentStatus && ["unpaid", "payment_pending", "paid", "failed", "refunded"].includes(paymentStatus)) updates.paymentStatus = paymentStatus;
  const order = await Order.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found." });
  if (order.status === "delivered") await awardLoyaltyPoints(order);
  await logActivity(req, "Updated order", "order", order._id, `${order.orderNumber}: ${order.status} / ${order.paymentStatus}`);
  if (order.user) await notifyUser(getIO(), order.user, { type: "order", title: "Order status updated", message: `${order.orderNumber}: ${order.status.replaceAll("_", " ")}`, href: "/account" });
  res.json({ order });
});

router.patch("/admin/:id/delivery", protect, adminOnly, requirePermission("delivery"), async (req, res) => {
  const allowed = ["pending", "assigned", "picked_up", "in_transit", "delivered", "failed"];
  const updates = {};
  for (const key of ["courier", "trackingNumber", "assignedTo", "deliveryNotes"]) {
    if (typeof req.body[key] === "string") updates[`delivery.${key}`] = req.body[key].slice(0, 300);
  }
  if (allowed.includes(req.body.deliveryStatus)) {
    updates["delivery.deliveryStatus"] = req.body.deliveryStatus;
    if (req.body.deliveryStatus === "picked_up" || req.body.deliveryStatus === "in_transit") updates["delivery.dispatchedAt"] = new Date();
    if (req.body.deliveryStatus === "delivered") { updates["delivery.deliveredAt"] = new Date(); updates.status = "delivered"; }
  }
  const order = await Order.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found." });
  if (order.delivery?.deliveryStatus === "delivered") await awardLoyaltyPoints(order);
  await logActivity(req, "Updated delivery", "order", order._id, `${order.orderNumber}: ${order.delivery?.deliveryStatus || "pending"}`);
  if (order.user) await notifyUser(getIO(), order.user, { type: "delivery", title: "Delivery update", message: `${order.orderNumber}: ${order.delivery?.deliveryStatus?.replaceAll("_", " ") || "pending"}`, href: "/account" });
  res.json({ order });
});

export default router;
