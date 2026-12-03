import mongoose from "mongoose";

const heroSlideSchema = new mongoose.Schema({
  kicker: { type: String, default: "", maxlength: 100 },
  title: { type: String, default: "", maxlength: 100 },
  accent: { type: String, default: "", maxlength: 100 },
  text: { type: String, default: "", maxlength: 350 },
  image: { type: String, default: "", maxlength: 1200 },
  label: { type: String, default: "", maxlength: 80 },
  button: { type: String, default: "", maxlength: 50 }
}, { _id: false });

const settingsSchema = new mongoose.Schema({
  key: { type: String, default: "main", unique: true },
  brandName: { type: String, default: "Rima Cake House", maxlength: 80 },
  brandLogo: { type: String, default: "/rima-cake-logo.svg", maxlength: 1200 },
  heroSlides: { type: [heroSlideSchema], default: [] },
  appearance: {
    floatingStickers: { type: Boolean, default: true },
    ambientMotion: { type: Boolean, default: true },
    accentColor: { type: String, default: "#c94c61" }
  }
}, { timestamps: true });

export default mongoose.model("SiteSettings", settingsSchema);
