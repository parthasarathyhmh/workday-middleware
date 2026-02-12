import * as winston from 'winston';
import * as path from 'path';

const { combine, timestamp, printf } = winston.format;

const logFormat = printf((info) => {
  return `${String(info.timestamp)} [${info.level}] ${String(info.message)}`;
});

// absolute path
const logFilePath = path.join(process.cwd(), 'logs', 'jobpost.log');
export const jobPostFileLogger = winston.createLogger({
  level: 'debug',
  format: combine(
    timestamp({
      format: 'YYYY-MM-DD HH:mm:ss',
    }),
    logFormat,
  ),
  transports: [
    new winston.transports.File({
      filename: logFilePath,
    }),
    new winston.transports.Console(),
  ],
});
