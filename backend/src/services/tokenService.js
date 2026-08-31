import crypto from "crypto";
import jwt from "jsonwebtoken";

const requireSecret = (name) => {
  const secret = process.env[name];
  if (!secret || secret.length < 32)
    throw new Error(`${name} must be at least 32 characters`);
  return secret;
};

export const generateAccessToken = (userId, sessionId) =>
  jwt.sign(
    { userId: userId.toString(), sessionId },
    requireSecret("JWT_ACCESS_SECRET"),
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m" },
  );

export const generateRefreshToken = (sessionId, version) =>
  jwt.sign({ sessionId, version }, requireSecret("JWT_REFRESH_SECRET"), {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d",
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, requireSecret("JWT_ACCESS_SECRET"));
export const verifyRefreshToken = (token) =>
  jwt.verify(token, requireSecret("JWT_REFRESH_SECRET"));
export const generateSessionId = () =>
  `sess_${crypto.randomBytes(32).toString("hex")}`;
