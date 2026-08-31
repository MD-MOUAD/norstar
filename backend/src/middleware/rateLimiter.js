import rateLimit from "express-rate-limit";

const makeLimiter = (windowMs, limit, message, options = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      status: "error",
      message,
    },
    ...options,
  });

export const loginIPLimiter = makeLimiter(
  15 * 60 * 1000,
  20,
  "Too many login attempts, please try again later",
);

export const loginAccountLimiter = makeLimiter(
  15 * 60 * 1000,
  5,
  "Too many login attempts, please try again later",
  {
    keyGenerator: (req) => {
      const email = req.body?.email?.trim().toLowerCase();

      return email ? `account:${email}` : `account:unknown:${req.ip}`;
    },
  },
);

export const registerLimiter = makeLimiter(
  60 * 60 * 1000,
  3,
  "Too many registration attempts, please try again later",
);

export const refreshLimiter = makeLimiter(
  15 * 60 * 1000,
  20,
  "Too many refresh attempts, please try again later",
);

export const generalLimiter = makeLimiter(
  15 * 60 * 1000,
  200,
  "Too many requests, please try again later",
);
