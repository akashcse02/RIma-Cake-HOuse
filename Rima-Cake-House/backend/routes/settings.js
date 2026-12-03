import { Router } from "express";
import SiteSettings from "../models/SiteSettings.js";
import { protect, adminOnly, requirePermission } from "../middleware/auth.js";
import { logActivity } from "../operations.js";

const router = Router();
const defaults = {
  brandName: "Rima Cake House",
  brandLogo: "/rima-cake-logo.svg",
  heroSlides: [],
  appearance: { floatingStickers: true, ambientMotion: true, accentColor: "#c94c61" }
};

router.get("/public", async (_req, res) => {
  try {
    const settings = await SiteSettings.findOne({ key: "main" }).lean();
    res.json({ settings: settings ? { ...defaults, ...settings, appearance: { ...defaults.appearance, ...(settings.appearance || {}) } } : defaults });
  } catch (error) {
    console.error("Public settings error:", error.message);
    res.status(500).json({ message: "Could not load storefront settings." });
  }
});

router.patch("/", protect, adminOnly, requirePermission("appearance"), async (req, res) => {
  try {
    const body = req.body || {};
    const heroSlides = Array.isArray(body.heroSlides) ? body.heroSlides.slice(0, 4).map(slide => ({
      kicker: String(slide.kicker || "").trim().slice(0, 100),
      title: String(slide.title || "").trim().slice(0, 100),
      accent: String(slide.accent || "").trim().slice(0, 100),
      text: String(slide.text || "").trim().slice(0, 350),
      image: String(slide.image || "").trim().slice(0, 1200),
      label: String(slide.label || "").trim().slice(0, 80),
      button: String(slide.button || "").trim().slice(0, 50)
    })) : [];
    const appearance = {
      floatingStickers: body.appearance?.floatingStickers !== false,
      ambientMotion: body.appearance?.ambientMotion !== false,
      accentColor: /^#[0-9a-f]{6}$/i.test(body.appearance?.accentColor || "") ? body.appearance.accentColor : defaults.appearance.accentColor
    };
    const candidateLogo = String(body.brandLogo || defaults.brandLogo).trim().slice(0, 1200);
    const brandLogo = candidateLogo.startsWith("/") || /^https:\/\//i.test(candidateLogo) ? candidateLogo : defaults.brandLogo;
    const settings = await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: { brandName: "Rima Cake House", brandLogo, heroSlides, appearance } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    await logActivity(req, "Updated storefront appearance", "settings", "main", "Hero slides and brand settings updated");
    res.json({ message: "Storefront settings saved.", settings });
  } catch (error) {
    console.error("Save settings error:", error.message);
    res.status(500).json({ message: "Could not save storefront settings." });
  }
});

export default router;
