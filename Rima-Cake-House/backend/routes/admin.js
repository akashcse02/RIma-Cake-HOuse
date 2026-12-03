import { Router } from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Expense from "../models/Expense.js";
import User from "../models/User.js";
import AdminActivityLog from "../models/AdminActivityLog.js";
import Notification from "../models/Notification.js";
import { protect, adminOnly, requirePermission } from "../middleware/auth.js";
import { logActivity } from "../operations.js";

const router = Router();
router.use(protect, adminOnly);
const PERMISSIONS = ["orders", "products", "requests", "gallery", "customers", "finance", "inventory", "delivery", "support", "reports", "appearance"];

router.get("/stats", async (_req, res) => {
  const [orders, products, revenue, pending] = await Promise.all([
    Order.countDocuments(), Product.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: "cancelled" }, paymentStatus: "paid" } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    Order.countDocuments({ status: "pending" })
  ]);
  res.json({ stats: { orders, products, pending, paidRevenue: revenue[0]?.total || 0 } });
});

router.get("/finance", requirePermission("finance"), async (req, res) => {
  const now = new Date();
  const from = req.query.from ? new Date(req.query.from) : new Date(0);
  const to = req.query.to ? new Date(req.query.to) : new Date(now.getTime() + 86400000);
  const [revenueRows, expenseRows, recentExpenses] = await Promise.all([
    Order.aggregate([{ $match: { createdAt: { $gte: from, $lt: to }, status: { $ne: "cancelled" }, paymentStatus: "paid" } }, { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }]),
    Expense.aggregate([{ $match: { date: { $gte: from, $lt: to } } }, { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
    Expense.find({ date: { $gte: from, $lt: to } }).sort({ date: -1 }).limit(100)
  ]);
  const revenue = revenueRows[0]?.total || 0;
  const expenses = expenseRows[0]?.total || 0;
  res.json({ finance: { from, to, revenue, expenses, profit: revenue - expenses, paidOrders: revenueRows[0]?.count || 0, expenseCount: expenseRows[0]?.count || 0 }, expenses: recentExpenses });
});
router.get("/expenses", requirePermission("finance"), async (_req, res) => {
  const expenses = await Expense.find().sort({ date: -1 }).limit(300);
  res.json({ expenses });
});
router.post("/expenses", requirePermission("finance"), async (req, res) => {
  try {
    const expense = await Expense.create({ ...req.body, date: req.body.date || new Date() });
    await logActivity(req, "Recorded expense", "expense", expense._id, `${expense.title}: ৳${expense.amount}`);
    res.status(201).json({ expense });
  } catch (error) { res.status(400).json({ message: error.message || "Could not record expense." }); }
});
router.patch("/expenses/:id", requirePermission("finance"), async (req, res) => {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!expense) return res.status(404).json({ message: "Expense not found." });
    await logActivity(req, "Updated expense", "expense", expense._id, expense.title);
    res.json({ expense });
  } catch (error) { res.status(400).json({ message: error.message || "Could not update expense." }); }
});
router.delete("/expenses/:id", requirePermission("finance"), async (req, res) => {
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) return res.status(404).json({ message: "Expense not found." });
  await logActivity(req, "Deleted expense", "expense", expense._id, expense.title);
  res.json({ message: "Expense deleted." });
});

router.get("/customers", requirePermission("customers"), async (_req, res) => {
  const [customers, orderStats] = await Promise.all([
    User.find({ role: "customer" }).select("name email phone customerStatus customerNotes customerTags createdAt").sort({ createdAt: -1 }).limit(500),
    Order.aggregate([{ $match: { user: { $ne: null }, status: { $ne: "cancelled" } } }, { $group: { _id: "$user", orderCount: { $sum: 1 }, totalSpend: { $sum: "$total" }, lastOrderAt: { $max: "$createdAt" } } }])
  ]);
  const stats = new Map(orderStats.map(row => [String(row._id), row]));
  res.json({ customers: customers.map(customer => ({ ...customer.toObject(), ...(stats.get(String(customer._id)) || { orderCount: 0, totalSpend: 0, lastOrderAt: null }) })) });
});
router.patch("/customers/:id", requirePermission("customers"), async (req, res) => {
  const updates = {};
  if (["active", "vip", "blocked"].includes(req.body.customerStatus)) updates.customerStatus = req.body.customerStatus;
  if (typeof req.body.customerNotes === "string") updates.customerNotes = req.body.customerNotes.slice(0, 1000);
  if (Array.isArray(req.body.customerTags)) updates.customerTags = req.body.customerTags.map(tag => String(tag).slice(0, 30)).slice(0, 20);
  const customer = await User.findOneAndUpdate({ _id: req.params.id, role: "customer" }, updates, { new: true }).select("name email phone customerStatus customerNotes customerTags");
  if (!customer) return res.status(404).json({ message: "Customer not found." });
  await logActivity(req, "Updated customer profile", "customer", customer._id, customer.name);
  res.json({ customer });
});

router.get("/coadmins", async (req, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Only the primary admin can manage co-admin permissions." });
  const coadmins = await User.find({ role: "coadmin" }).select("name email phone permissions createdAt").sort({ createdAt: -1 });
  res.json({ coadmins, availablePermissions: PERMISSIONS });
});
router.patch("/coadmins/:id/permissions", async (req, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Only the primary admin can manage co-admin permissions." });
  if (!Array.isArray(req.body.permissions) || req.body.permissions.some(value => !PERMISSIONS.includes(value))) return res.status(400).json({ message: "Invalid permission list." });
  const coadmin = await User.findOneAndUpdate({ _id: req.params.id, role: "coadmin" }, { permissions: [...new Set(req.body.permissions)] }, { new: true }).select("name email permissions");
  if (!coadmin) return res.status(404).json({ message: "Co-admin not found." });
  await logActivity(req, "Changed co-admin permissions", "coadmin", coadmin._id, coadmin.name);
  res.json({ coadmin });
});

router.get("/activity", requirePermission("reports"), async (_req, res) => {
  const activities = await AdminActivityLog.find().sort({ createdAt: -1 }).limit(100);
  res.json({ activities });
});
router.get("/notifications", async (req, res) => {
  const notifications = await Notification.find({ audience: "staff" }).sort({ createdAt: -1 }).limit(100);
  res.json({ notifications });
});
router.patch("/notifications/:id/read", async (req, res) => {
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, audience: "staff" }, { readAt: new Date() }, { new: true });
  if (!notification) return res.status(404).json({ message: "Notification not found." });
  res.json({ notification });
});
router.patch("/notifications/read-all", async (_req, res) => {
  await Notification.updateMany({ audience: "staff", readAt: null }, { $set: { readAt: new Date() } });
  res.json({ message: "Notifications marked as read." });
});

router.get("/report-summary", requirePermission("reports"), async (_req, res) => {
  const [orders, products, customers, expenses, revenue] = await Promise.all([
    Order.countDocuments(), Product.countDocuments(), User.countDocuments({ role: "customer" }),
    Expense.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
    Order.aggregate([{ $match: { paymentStatus: "paid", status: { $ne: "cancelled" } } }, { $group: { _id: null, total: { $sum: "$total" } } }])
  ]);
  res.json({ report: { orders, products, customers, expenses: expenses[0]?.total || 0, revenue: revenue[0]?.total || 0 } });
});

export default router;
