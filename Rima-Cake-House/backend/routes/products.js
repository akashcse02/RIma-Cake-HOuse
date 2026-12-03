import { Router } from "express";
import Product from "../models/Product.js";
import { protect, adminOnly, requirePermission } from "../middleware/auth.js";
import { slugify } from "../utils.js";
import { logActivity } from "../operations.js";

const router = Router();

router.get("/", async (req, res) => {
  const { category, search, featured } = req.query;
  const filter = { isAvailable: true };
  if (category && category !== "All") filter.category = category;
  if (featured === "true") filter.isFeatured = true;
  if (search) filter.name = { $regex: search, $options: "i" };
  const products = await Product.find(filter).sort({ isFeatured: -1, createdAt: -1 });
  res.json({ products });
});

router.get("/admin/all", protect, adminOnly, requirePermission("products"), async (_req, res) => {
  const products = await Product.find().sort({ isFeatured: -1, createdAt: -1 });
  res.json({ products });
});

router.get("/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Cake not found." });
  res.json({ product });
});

router.post("/", protect, adminOnly, requirePermission("products"), async (req, res) => {
  try {
    const product = await Product.create({ ...req.body, slug: slugify(req.body.name) + "-" + Date.now() });
    await logActivity(req, "Added product", "product", product._id, product.name);
    res.status(201).json({ product });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not create product." });
  }
});

router.patch("/:id", protect, adminOnly, requirePermission("products"), async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.name) updates.slug = slugify(updates.name) + "-" + Date.now();
    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: "Cake not found." });
    await logActivity(req, "Updated product", "product", product._id, product.name);
    res.json({ product });
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not update product." });
  }
});

router.delete("/:id", protect, adminOnly, requirePermission("products"), async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Cake not found." });
  await logActivity(req, "Deleted product", "product", product._id, product.name);
  res.json({ message: "Product deleted." });
});

export default router;
