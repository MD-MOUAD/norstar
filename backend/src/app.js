import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import logger from "./utils/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import AppError from "./utils/AppError.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { generalLimiter } from "./middleware/rateLimiter.js";

const app = express();

app.set("trust proxy", 1);

// Security
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

// Body parsing
app.use(express.json({ limit: "10kb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10kb",
  }),
);

app.use(cookieParser());

// HTTP request logging
app.use((req, res, next) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    logger.info("HTTP request", {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      ip: req.ip,
      durationMs: Date.now() - startedAt,
    });
  });

  next();
});

// Rate limiting
app.use(generalLimiter);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "success",
    message: "OK",
  });
});

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);

// 404
app.use((req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

// Error handler
app.use(errorHandler);

export default app;
