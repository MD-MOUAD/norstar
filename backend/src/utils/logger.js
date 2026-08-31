import fs from "fs";
import path from "path";
import { createLogger, format, transports } from "winston";

const isProduction = process.env.NODE_ENV === "production";

const logDirectory = path.join(process.cwd(), "logs");

if (!fs.existsSync(logDirectory)) {
  fs.mkdirSync(logDirectory, { recursive: true });
}

const developmentFormat = format.combine(
  format.colorize(),
  format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  format.errors({ stack: true }),
  format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let output = `${timestamp} ${level}: ${message}`;

    if (stack) {
      output += `\n${stack}`;
    }

    if (Object.keys(meta).length > 0) {
      output += `\n${JSON.stringify(meta, null, 2)}`;
    }

    return output;
  }),
);

const productionFormat = format.combine(
  format.timestamp(),
  format.errors({ stack: true }),
  format.json(),
);

const loggerTransports = [
  new transports.Console({
    format: isProduction ? productionFormat : developmentFormat,
  }),
];

if (isProduction) {
  loggerTransports.push(
    new transports.File({
      filename: path.join(logDirectory, "application.log"),
      maxsize: 10 * 1024 * 1024,
      maxFiles: 5,
      format: productionFormat,
    }),
  );
}

const logger = createLogger({
  level: process.env.LOG_LEVEL || "info",
  transports: loggerTransports,
});

export default logger;
