import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true, index: true },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  refreshTokenVersion: { type: Number, default: 1 },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  lastUsedAt: { type: Date, default: Date.now },
  isValid: { type: Boolean, default: true, index: true },
  deviceInfo: {
    userAgent: String,
    ipAddress: String,
    deviceName: String,
    browser: String,
    os: String,
  },
});

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
sessionSchema.index({ userId: 1, isValid: 1 });

export default mongoose.model("Session", sessionSchema);
