import ms from "ms";

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

export const ERROR_MESSAGES = {
  AUTH_REQUIRED: "Authentication required",
  INVALID_TOKEN: "Invalid token",
  TOKEN_EXPIRED: "Token expired",
  INVALID_CREDENTIALS: "Invalid email or password",
  EMAIL_ALREADY_EXIST: "User already exists with this email",
  REFRESH_TOKEN_REQUIRED: "Refresh token required",
  SESSION_NOT_FOUND: "Session not found",
  SESSION_INVALID: "Session is no longer valid",
  SESSION_EXPIRED: "Session has expired",
};

export const SUCCESS_MESSAGES = {
  LOGGED_OUT: "Logged out successfully",
  LOGGED_OUT_ALL: "Logged out from all devices",
  SESSION_REVOKED: "Session revoked",
};

const REFRESH_COOKIE_PATH = "/api/v1/auth";

export const refreshTokenMaxAge = ms(process.env.REFRESH_TOKEN_EXPIRY || "7d");

export const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.COOKIE_SAMESITE || "lax",
  maxAge: refreshTokenMaxAge,
  path: REFRESH_COOKIE_PATH,
  domain: process.env.COOKIE_DOMAIN || undefined,
};
