import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { publicUser } from "./authController.js";
import catchAsync from "../utils/catchAsync.js";
import { ERROR_MESSAGES, HTTP_STATUS } from "../config/constants.js";

export const getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.userId);

  if (!user) {
    return next(
      new AppError(ERROR_MESSAGES.USER_NOT_FOUND, HTTP_STATUS.UNAUTHORIZED),
    );
  }

  return res.status(HTTP_STATUS.OK).json({
    status: "success",
    data: {
      user: publicUser(user),
    },
  });
});
