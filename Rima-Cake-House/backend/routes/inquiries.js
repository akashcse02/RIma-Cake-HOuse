import { Router } from "express";
import Inquiry from "../models/Inquiry.js";
import { protect, adminOnly, requirePermission } from "../middleware/auth.js";
import { logActivity } from "../operations.js";
const router = Router();
router.post("/", async (req,res) => {
  try {
    const { name, phone, email="", kind="subscription", type="", quantity="", details="" } = req.body;
    if(!name?.trim() || !phone?.trim()) return res.status(400).json({message:"Name and phone number are required."});
    const inquiry = await Inquiry.create({ name, phone, email, kind, type, quantity, details });
    res.status(201).json({ message:"Your request has been received.", inquiryId:inquiry._id });
  } catch { res.status(500).json({message:"Could not save your request."}); }
});
router.get("/admin/all", protect, adminOnly, requirePermission("requests"), async (_req,res) => {
  const inquiries = await Inquiry.find().sort({createdAt:-1}).limit(200);
  res.json({inquiries});
});
router.patch("/admin/:id", protect, adminOnly, requirePermission("requests"), async (req,res) => {
  const allowed=["new","contacted","closed"];
  if(!allowed.includes(req.body.status)) return res.status(400).json({message:"Invalid request status."});
  const inquiry=await Inquiry.findByIdAndUpdate(req.params.id,{status:req.body.status},{new:true});
  if(!inquiry) return res.status(404).json({message:"Request not found."});
  await logActivity(req, "Updated customer request", "inquiry", inquiry._id, inquiry.name);
  res.json({inquiry});
});
export default router;
