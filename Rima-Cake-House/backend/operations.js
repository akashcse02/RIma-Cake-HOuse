import AdminActivityLog from "./models/AdminActivityLog.js";
import Notification from "./models/Notification.js";

export async function logActivity(req, action, entityType = "general", entityId = "", details = "") {
  try {
    await AdminActivityLog.create({
      actor: req?.user?._id || null,
      actorName: req?.user?.name || "System",
      actorRole: req?.user?.role || "system",
      action, entityType, entityId: String(entityId || ""), details: String(details || "").slice(0, 500)
    });
  } catch (error) { console.error("Activity log could not be saved:", error.message); }
}

export async function notifyStaff(io, payload) {
  try {
    const notification = await Notification.create({ audience: "staff", ...payload });
    io?.to("staff").emit("notification:new", notification);
    return notification;
  } catch (error) { console.error("Staff notification could not be saved:", error.message); }
}

export async function notifyUser(io, recipient, payload) {
  if (!recipient) return;
  try {
    const notification = await Notification.create({ audience: "user", recipient, ...payload });
    io?.to(`user:${recipient}`).emit("notification:new", notification);
    return notification;
  } catch (error) { console.error("User notification could not be saved:", error.message); }
}
