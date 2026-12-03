import mongoose from "mongoose";
const activitySchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  actorName: { type: String, default: "System" },
  actorRole: { type: String, default: "system" },
  action: { type: String, required: true, maxlength: 80 },
  entityType: { type: String, default: "general", maxlength: 60 },
  entityId: { type: String, default: "" },
  details: { type: String, default: "", maxlength: 500 }
}, { timestamps: true });
export default mongoose.model("AdminActivityLog", activitySchema);
