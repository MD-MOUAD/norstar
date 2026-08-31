import "dotenv/config";

import app from "./app.js";
import logger from "./utils/logger.js";
import { connectDatabase, closeDatabase } from "./config/database.js";

const PORT = Number(process.env.PORT || 5000);

let server;
let isShuttingDown = false;

const start = async () => {
  await connectDatabase();

  server = app.listen(PORT, () => {
    logger.info("Server started", {
      port: PORT,
      environment: process.env.NODE_ENV || "development",
    });
  });
};

const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  logger.info(`${signal} received, shutting down`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    await closeDatabase();

    logger.info("Shutdown completed");

    process.exit(exitCode);
  } catch (error) {
    logger.error("Shutdown failed", {
      message: error.message,
      stack: error.stack,
    });

    process.exit(1);
  }
};

// Uncaught synchronous exceptions
process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", {
    message: error.message,
    stack: error.stack,
  });

  shutdown("uncaughtException", 1);
});

// Unhandled promise rejections
process.on("unhandledRejection", (error) => {
  logger.error("Unhandled rejection", {
    message: error?.message,
    stack: error?.stack,
  });

  shutdown("unhandledRejection", 1);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

start().catch((error) => {
  logger.error("Startup failed", {
    message: error.message,
    stack: error.stack,
  });

  shutdown("startup failure", 1);
});
