import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import AppError from "../utils/AppError.js";
import logger from "../utils/logger.js";
import { HTTP_STATUS } from "../config/constants.js";

const errorHandler = (error, req, res, next) => {
  let normalized = error;

  // Mongoose validation error
  if (error instanceof mongoose.Error.ValidationError) {
    normalized = new AppError(
      "Validation failed",
      HTTP_STATUS.BAD_REQUEST,
      Object.values(error.errors).map((item) => ({
        field: item.path,
        message: item.message,
      })),
    );
  }

  // Mongoose invalid ObjectId / CastError
  else if (error instanceof mongoose.Error.CastError) {
    normalized = new AppError(`Invalid ${error.path}`, HTTP_STATUS.BAD_REQUEST);
  }

  // MongoDB duplicate key
  else if (error.code === 11000) {
    const fields = Object.keys(error.keyPattern || {});

    normalized = new AppError(
      "A resource with this value already exists",
      HTTP_STATUS.CONFLICT,
      fields.map((field) => ({
        field,
        message: `${field} already exists`,
      })),
    );
  }

  // JWT errors
  else if (error instanceof jwt.TokenExpiredError) {
    normalized = new AppError("Token expired", HTTP_STATUS.UNAUTHORIZED);
  } else if (error instanceof jwt.JsonWebTokenError) {
    normalized = new AppError("Invalid token", HTTP_STATUS.UNAUTHORIZED);
  }

  // Log
  const isDevelopment = process.env.NODE_ENV !== "production";

  logger.error(normalized.message, {
    error: error.name,
    stack: error.stack,
    method: req.method,
    path: req.originalUrl,
    statusCode: normalized.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR,
  });

  // Response
  const statusCode = normalized.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;

  const response = {
    status: normalized.status || "error",
    message:
      isDevelopment || normalized.isOperational
        ? normalized.message
        : "Internal server error",
  };

  if (normalized.errors?.length) {
    response.errors = normalized.errors;
  }

  return res.status(statusCode).json(response);
};

export default errorHandler;
