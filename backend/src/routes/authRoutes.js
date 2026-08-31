import express from "express";
import {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  getSessions,
  revokeSession,
} from "../controllers/authController.js";
import authenticate from "../middleware/authenticate.js";
import {
  registerLimiter,
  loginAccountLimiter,
  loginIPLimiter,
  refreshLimiter,
} from "../middleware/rateLimiter.js";
import validate from "../middleware/validation.js";
import { registerSchema, loginSchema } from "../validations/authValidation.js";

const router = express.Router();
router.post("/register", registerLimiter, validate(registerSchema), register);
router.post(
  "/login",
  loginIPLimiter,
  validate(loginSchema),
  loginAccountLimiter,
  login,
);

router.post("/refresh", refreshLimiter, refresh);
router.post("/logout", logout);
router.post("/logout-all", authenticate, logoutAll);
router.get("/sessions", authenticate, getSessions);
router.delete("/sessions/:sessionId", authenticate, revokeSession);

export default router;
