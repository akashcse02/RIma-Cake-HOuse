import { Router } from "express";
import Ingredient from "../models/Ingredient.js";
import Supplier from "../models/Supplier.js";
import { protect, adminOnly, requirePermission } from "../middleware/auth.js";
import { logActivity } from "../operations.js";
const router = Router();
router.use(protect, adminOnly, requirePermission("inventory"));

router.get("/ingredients", async (_req, res) => {
  const ingredients = await Ingredient.find().populate("supplier", "name phone").sort({ name: 1 });
  res.json({ ingredients });
});
router.post("/ingredients", async (req, res) => {
  try {
    const ingredient = await Ingredient.create(req.body);
    await logActivity(req, "Added ingredient", "ingredient", ingredient._id, ingredient.name);
    res.status(201).json({ ingredient });
  } catch (error) { res.status(400).json({ message: error.message || "Could not save ingredient." }); }
});
router.patch("/ingredients/:id", async (req, res) => {
  try {
    const ingredient = await Ingredient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate("supplier", "name phone");
    if (!ingredient) return res.status(404).json({ message: "Ingredient not found." });
    await logActivity(req, "Updated ingredient stock", "ingredient", ingredient._id, ingredient.name);
    res.json({ ingredient });
  } catch (error) { res.status(400).json({ message: error.message || "Could not update ingredient." }); }
});
router.delete("/ingredients/:id", async (req, res) => {
  const ingredient = await Ingredient.findByIdAndDelete(req.params.id);
  if (!ingredient) return res.status(404).json({ message: "Ingredient not found." });
  await logActivity(req, "Deleted ingredient", "ingredient", ingredient._id, ingredient.name);
  res.json({ message: "Ingredient deleted." });
});

router.get("/suppliers", async (_req, res) => {
  const suppliers = await Supplier.find().sort({ name: 1 });
  res.json({ suppliers });
});
router.post("/suppliers", async (req, res) => {
  try {
    const supplier = await Supplier.create(req.body);
    await logActivity(req, "Added supplier", "supplier", supplier._id, supplier.name);
    res.status(201).json({ supplier });
  } catch (error) { res.status(400).json({ message: error.message || "Could not save supplier." }); }
});
router.patch("/suppliers/:id", async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!supplier) return res.status(404).json({ message: "Supplier not found." });
    await logActivity(req, "Updated supplier", "supplier", supplier._id, supplier.name);
    res.json({ supplier });
  } catch (error) { res.status(400).json({ message: error.message || "Could not update supplier." }); }
});
router.delete("/suppliers/:id", async (req, res) => {
  const supplier = await Supplier.findByIdAndDelete(req.params.id);
  if (!supplier) return res.status(404).json({ message: "Supplier not found." });
  await logActivity(req, "Deleted supplier", "supplier", supplier._id, supplier.name);
  res.json({ message: "Supplier deleted." });
});
export default router;
