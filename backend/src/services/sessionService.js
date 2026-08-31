import ms from "ms";
import { UAParser } from "ua-parser-js";
import Session from "../models/Session.js";
import AppError from "../utils/AppError.js";
import { ERROR_MESSAGES, HTTP_STATUS } from "../config/constants.js";
import { generateSessionId } from "./tokenService.js";

const createSession = async (userId, userAgent = "", ipAddress = "") => {
  const parser = new UAParser(userAgent);
  const result = parser.getResult();
  return Session.create({
    sessionId: generateSessionId(),
    userId,
    expiresAt: new Date(
      Date.now() + ms(process.env.REFRESH_TOKEN_EXPIRY || "7d"),
    ),
    deviceInfo: {
      userAgent,
      ipAddress,
      deviceName: result.device.model || result.device.type || "Unknown device",
      browser: [result.browser.name, result.browser.version]
        .filter(Boolean)
        .join(" "),
      os: [result.os.name, result.os.version].filter(Boolean).join(" "),
    },
  });
};

const rotateRefreshToken = (sessionId, version) =>
  Session.findOneAndUpdate(
    {
      sessionId,
      refreshTokenVersion: version,
      isValid: true,
      expiresAt: { $gt: new Date() },
    },
    {
      $inc: { refreshTokenVersion: 1 },
      $set: { lastUsedAt: new Date() },
    },
    { new: true },
  );

const revokeSession = (sessionId) =>
  Session.findOneAndUpdate(
    { sessionId },
    { isValid: false, lastUsedAt: new Date() },
    { new: true },
  );

const revokeAllUserSessions = async (userId) => {
  const result = await Session.updateMany(
    { userId, isValid: true },
    { isValid: false, lastUsedAt: new Date() },
  );
  return result.modifiedCount;
};

const getActiveSessions = (userId) =>
  Session.find({ userId, isValid: true, expiresAt: { $gt: new Date() } })
    .select("-_id -userId -refreshTokenVersion -__v")
    .sort({ lastUsedAt: -1 });

const sessionService = {
  createSession,
  revokeSession,
  revokeAllUserSessions,
  getActiveSessions,
  rotateRefreshToken,
};
export default sessionService;
