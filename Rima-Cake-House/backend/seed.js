import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Product from "./models/Product.js";

const cakes = [
  { name: "Classic Chocolate Truffle", category: "Chocolate", price: 1250, weight: "1 kg", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85", description: "Rich chocolate sponge layered with smooth chocolate ganache.", isFeatured: true, tags: ["birthday", "chocolate"] },
  { name: "Strawberry Dream", category: "Fruit Cakes", price: 1450, weight: "1 kg", image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1000&q=85", description: "A soft celebration cake with strawberry-inspired cream and decoration.", isFeatured: true, tags: ["anniversary", "strawberry"] },
  { name: "Red Velvet Romance", category: "Premium", price: 1550, weight: "1 kg", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85", description: "A special red velvet style cake for memorable moments.", isFeatured: true, tags: ["wedding", "red velvet"] },
  { name: "Vanilla Cloud", category: "Classic", price: 1100, weight: "1 kg", image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=85", description: "Light vanilla sponge with delicate cream.", tags: ["birthday", "vanilla"] },
  { name: "Caramel Crunch", category: "Premium", price: 1350, weight: "1 kg", image: "https://images.unsplash.com/photo-1542826438-bd32f43d626f?auto=format&fit=crop&w=1000&q=85", description: "Caramel notes with a delightful crunch.", tags: ["party", "caramel"] },
  { name: "Mini Cupcake Box", category: "Cupcakes", price: 650, weight: "6 pieces", image: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=1000&q=85", description: "A lovely box of assorted mini cupcakes.", tags: ["party", "cupcake"] }
];

try {
  await connectDB();
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@rimacakehouse.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 12 || adminPassword.startsWith("SET_A_NEW_")) {
    throw new Error("Set a new ADMIN_PASSWORD (at least 12 characters) in backend/.env before seeding.");
  }
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({ name: process.env.ADMIN_NAME || "Rima Cake Admin", email: adminEmail, phone: process.env.ADMIN_PHONE || "01785039400", password: await bcrypt.hash(adminPassword, 12), role: "admin" });
  } else {
    admin.role = "admin";
    admin.name = process.env.ADMIN_NAME || "Rima Cake Admin";
    if (process.env.ADMIN_PHONE) admin.phone = process.env.ADMIN_PHONE;
    if (process.env.ADMIN_PASSWORD) admin.password = await bcrypt.hash(adminPassword, 12);
    await admin.save();
  }

  const coadminEmail = (process.env.COADMIN_EMAIL || "coadmin@rimacakehouse.local").toLowerCase();
  const coadminPassword = process.env.COADMIN_PASSWORD;
  if (!coadminPassword || coadminPassword.length < 12 || coadminPassword.startsWith("SET_A_NEW_")) {
    throw new Error("Set a new COADMIN_PASSWORD (at least 12 characters) in backend/.env before seeding.");
  }
  let coadmin = await User.findOne({ email: coadminEmail });
  if (!coadmin) {
    await User.create({ name: process.env.COADMIN_NAME || "Rima Cake Co-admin", email: coadminEmail, phone: process.env.COADMIN_PHONE || "", password: await bcrypt.hash(coadminPassword, 12), role: "coadmin" });
  } else {
    coadmin.role = "coadmin";
    coadmin.name = process.env.COADMIN_NAME || "Rima Cake Co-admin";
    if (!Array.isArray(coadmin.permissions)) coadmin.permissions = ["orders", "products", "requests", "gallery", "customers", "finance", "inventory", "delivery", "support", "reports", "appearance"];
    if (process.env.COADMIN_PASSWORD) coadmin.password = await bcrypt.hash(coadminPassword, 12);
    await coadmin.save();
  }

  if (await Product.countDocuments() === 0) {
    for (const cake of cakes) {
      const slug = cake.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Math.random().toString(36).slice(2, 7);
      await Product.create({ ...cake, slug, stock: 20 });
    }
  }
  console.log(`Seed complete. Admin: ${adminEmail}; Co-admin: ${coadminEmail}`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
