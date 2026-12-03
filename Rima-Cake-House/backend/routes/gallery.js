import { Router } from "express";
import Gallery from "../models/Gallery.js";
import { protect, adminOnly, requirePermission } from "../middleware/auth.js";
import { logActivity } from "../operations.js";
const router = Router();
router.get("/", async (_req,res) => {
  const photos = await Gallery.find({ approved:true }).sort({ createdAt:-1 }).limit(24).select("name imageData createdAt");
  res.json({ photos });
});
router.post("/", async (req,res) => {
  const { name="", imageData="" } = req.body;
  if (!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(imageData) || imageData.length > 1700000) {
    return res.status(400).json({ message:"Please upload a JPG, PNG or WebP image under 1.2 MB." });
  }
  await Gallery.create({ name, imageData, approved:false });
  res.status(201).json({ message:"Photo submitted for review." });
});
router.get("/admin/pending", protect, adminOnly, requirePermission("gallery"), async (_req,res) => {
  const photos = await Gallery.find({ approved:false }).sort({ createdAt:-1 }).limit(30);
  res.json({ photos });
});
router.patch("/admin/:id", protect, adminOnly, requirePermission("gallery"), async (req,res) => {
  if(req.body.approved===false){const removed=await Gallery.findByIdAndDelete(req.params.id);if(!removed)return res.status(404).json({message:"Photo not found."});await logActivity(req, "Rejected customer gallery photo", "gallery", req.params.id, "Photo rejected");return res.json({message:"Photo rejected."});}
  const photo = await Gallery.findByIdAndUpdate(req.params.id,{approved:true},{new:true});
  if(!photo) return res.status(404).json({message:"Photo not found."});
  await logActivity(req, "Approved customer gallery photo", "gallery", photo._id, photo.name);
  res.json({photo});
});
export default router;
