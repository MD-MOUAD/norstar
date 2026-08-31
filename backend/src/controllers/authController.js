import User from "../models/User.js";
import Session from "../models/Session.js";
import AppError from "../utils/AppError.js";
import catchAsync from "../utils/catchAsync.js";
import {
  generateRefreshToken,
  generateAccessToken,
  verifyRefreshToken,
} from "../services/tokenService.js";
import sessionService from "../services/sessionService.js";
import {
  REFRESH_COOKIE_OPTIONS,
  ERROR_MESSAGES,
  HTTP_STATUS,
  SUCCESS_MESSAGES,
} from "../config/constants.js";

export const publicUser = (user) => ({
  id: user._id,
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  role: user.role,
  createdAt: user.createdAt,
});
const setRefreshCookie = (res, token) =>
  res.cookie("refreshToken", token, REFRESH_COOKIE_OPTIONS);
const clearRefreshCookie = (res) =>
  res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);

const createAuthResponse = async (req, res, user, statusCode) => {
  const session = await sessionService.createSession(
    user._id,
    req.get("user-agent"),
    req.ip,
  );
  const accessToken = generateAccessToken(user._id, session.sessionId);
  setRefreshCookie(
    res,
    generateRefreshToken(session.sessionId, session.refreshTokenVersion),
  );
  return res
    .status(statusCode)
    .json({ status: "success", data: { accessToken, user: publicUser(user) } });
};

export const register = catchAsync(async (req, res, next) => {
  const existingUser = await User.findOne({ email: req.body.email });
  if (existingUser)
    return next(
      new AppError(ERROR_MESSAGES.EMAIL_ALREADY_EXIST, HTTP_STATUS.CONFLICT),
    );
  const user = await User.create(req.body);
  return createAuthResponse(req, res, user, HTTP_STATUS.CREATED);
});

export const login = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email }).select(
    "+password",
  );
  if (!user || !(await user.comparePassword(req.body.password)))
    return next(
      new AppError(
        ERROR_MESSAGES.INVALID_CREDENTIALS,
        HTTP_STATUS.UNAUTHORIZED,
      ),
    );
  return createAuthResponse(req, res, user, HTTP_STATUS.OK);
});

export const refresh = catchAsync(async (req, res, next) => {
  const token = req.cookies.refreshToken;
  if (!token)
    return next(
      new AppError(
        ERROR_MESSAGES.REFRESH_TOKEN_REQUIRED,
        HTTP_STATUS.UNAUTHORIZED,
      ),
    );
  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch (error) {
    return next(
      new AppError(
        error.name === "TokenExpiredError"
          ? ERROR_MESSAGES.TOKEN_EXPIRED
          : ERROR_MESSAGES.INVALID_TOKEN,
        HTTP_STATUS.UNAUTHORIZED,
      ),
    );
  }

  // atomic session validation and token rotation: validate the session and increment it's refreshToken version at the same time

  const session = await sessionService.rotateRefreshToken(
    payload.sessionId,
    payload.version,
  );

  if (!session) {
    return next(
      new AppError(ERROR_MESSAGES.INVALID_TOKEN, HTTP_STATUS.UNAUTHORIZED),
    );
  }

  const user = await User.findById(session.userId);
  if (!user)
    return next(
      new AppError(ERROR_MESSAGES.INVALID_TOKEN, HTTP_STATUS.UNAUTHORIZED),
    );

  const newRefreshToken = generateRefreshToken(
    session.sessionId,
    session.refreshTokenVersion,
  );
  setRefreshCookie(res, newRefreshToken);

  return res.status(HTTP_STATUS.OK).json({
    status: "success",
    data: {
      accessToken: generateAccessToken(user._id, session.sessionId),
    },
  });
});

export const logout = catchAsync(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await sessionService.revokeSession(payload.sessionId);
    } catch (error) {
      /* Clear invalid cookies too. */
    }
  }
  clearRefreshCookie(res);
  return res
    .status(HTTP_STATUS.OK)
    .json({ status: "success", message: SUCCESS_MESSAGES.LOGGED_OUT });
});

export const logoutAll = catchAsync(async (req, res) => {
  await sessionService.revokeAllUserSessions(req.user.userId);
  clearRefreshCookie(res);
  return res.status(HTTP_STATUS.OK).json({
    status: "success",
    message: SUCCESS_MESSAGES.LOGGED_OUT_ALL,
  });
});

export const getSessions = catchAsync(async (req, res) => {
  const sessions = await sessionService.getActiveSessions(req.user.userId);
  return res.status(HTTP_STATUS.OK).json({
    status: "success",
    data: {
      sessions: sessions.map((session) => ({
        ...session.toObject(),
        isCurrent: session.sessionId === req.sessionId,
      })),
    },
  });
});

export const revokeSession = catchAsync(async (req, res, next) => {
  const session = await Session.findOne({
    sessionId: req.params.sessionId,
    userId: req.user.userId,
  });
  if (!session)
    return next(
      new AppError(ERROR_MESSAGES.SESSION_NOT_FOUND, HTTP_STATUS.NOT_FOUND),
    );
  await sessionService.revokeSession(session.sessionId);
  return res.status(HTTP_STATUS.OK).json({
    status: "success",
    message: SUCCESS_MESSAGES.SESSION_REVOKED,
  });
});
