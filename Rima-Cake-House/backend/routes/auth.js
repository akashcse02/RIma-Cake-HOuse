import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { signToken } from "../utils.js";

const router = Router();
const defaultCoAdminPermissions = ["orders", "products", "requests", "gallery", "customers", "finance", "inventory", "delivery", "support", "reports", "appearance"];
const publicUser = user => ({ id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, permissions: user.role === "coadmin" ? (Array.isArray(user.permissions) ? user.permissions : defaultCoAdminPermissions) : [], customerStatus: user.customerStatus || "active", loyaltyPoints: Number(user.loyaltyPoints || 0) });

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone = "" } = req.body;
    if (!name?.trim() || !email?.trim() || !phone?.trim() || !password || password.length < 8) {
      return res.status(400).json({ message: "Name, email, phone and a password of at least 8 characters are required." });
    }
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    const user = await User.create({
      name: name.trim(), email: normalizedEmail, phone: phone.trim(),
      password: await bcrypt.hash(password, 12), role: "customer"
    });
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    res.status(500).json({ message: "Could not create account." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const identifier = String(req.body.identifier || req.body.email || "").trim();
    const normalizedEmail = identifier.toLowerCase();
    const normalizedPhone = identifier.replace(/[\s-]/g, "");
    const user = await User.findOne({
      $or: [{ email: normalizedEmail }, { phone: normalizedPhone }, { phone: identifier }]
    }).select("+password");
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) {
      return res.status(401).json({ message: "Email / phone or password is incorrect." });
    }
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch {
    res.status(500).json({ message: "Login failed." });
  }
});

router.get("/me", protect, (req, res) => res.json({ user: publicUser(req.user) }));

router.patch("/me", protect, async (req, res) => {
  try {
    const updates = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) updates.name = req.body.name.trim();
    if (typeof req.body.phone === "string") updates.phone = req.body.phone.trim();
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ user: publicUser(user) });
  } catch {
    res.status(400).json({ message: "Could not update your profile." });
  }
});

export default router;
