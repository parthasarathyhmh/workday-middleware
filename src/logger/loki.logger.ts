import 'dotenv/config';
import winston from 'winston';
import fs from 'fs';
import path from 'path';
import DailyRotateFile from 'winston-daily-rotate-file';

const logDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

export const lokiLogger = winston.createLogger({
  level: 'debug',
  format: winston.format.combine(
    winston.format.timestamp({
      format: () =>
        new Date().toLocaleString('en-IN', {
          timeZone: 'Asia/Kolkata',
        }),
    }),
    winston.format.printf((info) => {
      return JSON.stringify(info, null, 2); // 👈 key fix
    }),
  ),
  transports: [
    new winston.transports.Console(),
    new DailyRotateFile({
      dirname: logDir,
      filename: 'logs-%DATE%.txt',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '30d', // keep 30 days
    }),
  ],
});
