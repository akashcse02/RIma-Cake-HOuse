import { Router } from "express";
import Notification from "../models/Notification.js";
import { protect } from "../middleware/auth.js";
const router = Router();
router.use(protect);
router.get("/mine", async (req, res) => {
  const filter = req.user.role === "customer" ? { audience: "user", recipient: req.user._id } : { audience: "staff" };
  const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json({ notifications });
});
router.patch("/:id/read", async (req, res) => {
  const filter = req.user.role === "customer"
    ? { _id: req.params.id, audience: "user", recipient: req.user._id }
    : { _id: req.params.id, audience: "staff" };
  const notification = await Notification.findOneAndUpdate(filter, { readAt: new Date() }, { new: true });
  if (!notification) return res.status(404).json({ message: "Notification not found." });
  res.json({ notification });
});
router.patch("/read-all", async (req, res) => {
  const filter = req.user.role === "customer"
    ? { audience: "user", recipient: req.user._id, readAt: null }
    : { audience: "staff", readAt: null };
  await Notification.updateMany(filter, { $set: { readAt: new Date() } });
  res.json({ message: "Notifications marked as read." });
});
export default router;
