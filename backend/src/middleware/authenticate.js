import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";
import { ERROR_MESSAGES, HTTP_STATUS } from "../config/constants.js";
import { verifyAccessToken } from "../services/tokenService.js";

const authenticate = (req, res, next) => {
  const authorization = req.get("authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(
      new AppError(ERROR_MESSAGES.AUTH_REQUIRED, HTTP_STATUS.UNAUTHORIZED),
    );
  }
  try {
    const payload = verifyAccessToken(authorization.split(" ")[1]);
    req.user = payload;
    req.sessionId = payload.sessionId;
    return next();
  } catch (error) {
    const message =
      error instanceof jwt.TokenExpiredError
        ? ERROR_MESSAGES.TOKEN_EXPIRED
        : ERROR_MESSAGES.INVALID_TOKEN;
    return next(new AppError(message, HTTP_STATUS.UNAUTHORIZED));
  }
};

export default authenticate;
