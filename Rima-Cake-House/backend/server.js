import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { createServer } from "node:http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./models/User.js";
import { connectDB } from "./config/db.js";
import { setIO } from "./socket.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import adminRoutes from "./routes/admin.js";
import inquiryRoutes from "./routes/inquiries.js";
import giftRoutes from "./routes/gifts.js";
import galleryRoutes from "./routes/gallery.js";
import settingsRoutes from "./routes/settings.js";
import inventoryRoutes from "./routes/inventory.js";
import chatRoutes from "./routes/chat.js";
import notificationRoutes from "./routes/notifications.js";

const app = express();
const httpServer = createServer(app);
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map(value => value.trim());
const corsOrigin = (origin, callback) => {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error("Origin is not allowed by CORS."));
};
app.use(helmet());
app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));

const io = new Server(httpServer, { cors: { origin: allowedOrigins, methods: ["GET", "POST", "PATCH"] } });
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication required"));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("name role");
    if (!user) return next(new Error("Account not found"));
    socket.user = user;
    next();
  } catch { next(new Error("Invalid session")); }
});
io.on("connection", socket => {
  socket.join(`user:${socket.user._id}`);
  if (["admin", "coadmin"].includes(socket.user.role)) socket.join("staff");
});
setIO(io);
app.set("io", io);

app.get("/api/health", (_req, res) => res.json({ status: "ok", brand: "Rima Cake House" }));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/gifts", giftRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/notifications", notificationRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong." });
});

const port = process.env.PORT || 5000;
connectDB().then(() => httpServer.listen(port, () => console.log(`Rima Cake House API running on ${port}`)))
  .catch(error => { console.error("Startup failed:", error.message); process.exit(1); });
