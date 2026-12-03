import jwt from "jsonwebtoken";
import User from "../models/User.js";

const defaultCoAdminPermissions = ["orders", "products", "requests", "gallery", "customers", "finance", "inventory", "delivery", "support", "reports", "appearance"];

export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1] : null;
    if (!token) return res.status(401).json({ message: "Please sign in to continue." });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) return res.status(401).json({ message: "Account not found." });
    next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please sign in again." });
  }
}

export async function optionalProtect(req, res, next) {
  if (!req.headers.authorization?.startsWith("Bearer ")) return next();
  return protect(req, res, next);
}

export function adminOnly(req, res, next) {
  if (!["admin", "coadmin"].includes(req.user?.role)) {
    return res.status(403).json({ message: "Staff access required." });
  }
  next();
}

export function requirePermission(permission) {
  return (req, res, next) => {
    if (req.user?.role === "admin") return next();
    const permissions = Array.isArray(req.user?.permissions) ? req.user.permissions : defaultCoAdminPermissions;
    const required = Array.isArray(permission) ? permission : [permission];
    if (!required.some(value => permissions.includes(value))) return res.status(403).json({ message: `You do not have permission to access ${required.join(" or ")}.` });
    next();
  };
}
