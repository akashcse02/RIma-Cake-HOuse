import { Router } from "express";
import Gift from "../models/Gift.js";
const router = Router();
router.post("/", async (req,res) => {
  try {
    const { recipientName="", senderName="", message, photoUrl="", musicUrl="", anonymous=false } = req.body;
    if (!message?.trim()) return res.status(400).json({ message:"Please add a personal message." });
    const safePhoto = value => !value || /^https?:\/\//i.test(value) || (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(value) && value.length < 1400000);
    const safeMusic = value => !value || /^https?:\/\//i.test(value);
    if (!safePhoto(photoUrl) || !safeMusic(musicUrl)) return res.status(400).json({ message:"Please use a valid image URL/upload and a valid music URL." });
    const slug = Math.random().toString(36).slice(2,7) + Date.now().toString(36);
    const gift = await Gift.create({ slug, recipientName, senderName, message, photoUrl, musicUrl, anonymous:!!anonymous });
    res.status(201).json({ gift });
  } catch { res.status(500).json({ message:"Could not create your surprise page." }); }
});
router.get("/:slug", async (req,res) => {
  const gift = await Gift.findOne({ slug:req.params.slug }).select("slug recipientName senderName message photoUrl musicUrl anonymous createdAt");
  if (!gift) return res.status(404).json({ message:"Gift page not found." });
  res.json({ gift });
});
export default router;
