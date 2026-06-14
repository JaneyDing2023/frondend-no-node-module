import { createLogger, format, transports } from "winston";
import "winston-daily-rotate-file";
import fs from "fs";
import os from "os";
import path from "path";

const { combine, errors, printf, splat, timestamp } = format;

const logFormatter = printf(
  ({ level, message, meta, stack, timestamp, ...rest }) => {
    return `${level}: ${timestamp} ${message}${stack ? ` ${stack}` : ""}${
      rest ? ` ${JSON.stringify(rest)}` : ""
    }`;
  }
);

const logFormat = combine(timestamp(), splat(), errors(), logFormatter);

export function create(metadata?: unknown) {
  const isWindows = process.platform === "win32";
  const logDir = isWindows
    ? process.env.NODE_ENV === "production"
      ? "d:\\logs\\vtplus"
      : "c:\\logs\\vtplus"
    : path.join(os.tmpdir(), "vtplus-logs");

  fs.mkdirSync(logDir, { recursive: true });
  const filename = path.join(logDir, "vtplus-%DATE%.log");

  const logger = createLogger({
    defaultMeta: metadata,
    transports: [
      new transports.DailyRotateFile({
        datePattern: "YYYY-MM-DD",
        filename: filename,
        format: logFormat,
        level: process.env.VTPLUS_LOG_LEVEL || "info",
        maxFiles: "14d",
        maxSize: "100m",
      }),
    ],
  });

  if (process.env.NODE_ENV !== "production") {
    logger.add(
      new transports.Console({
        format: logFormat,
      })
    );
  }

  return logger;
}
