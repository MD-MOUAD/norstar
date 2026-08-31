import mongoose from "mongoose";

import logger from "../utils/logger.js";

const connectDatabase = async () => {
  mongoose.connection.on("connected", () => {
    logger.info("MongoDB connected");
  });

  mongoose.connection.on("error", (error) => {
    logger.error("MongoDB error", {
      error: error.message,
      stack: error.stack,
    });
  });

  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
  });

  await mongoose.connect(process.env.MONGODB_URI);
};

const closeDatabase = async () => {
  await mongoose.connection.close();
  logger.info("MongoDB connection closed");
};

export { connectDatabase, closeDatabase };
