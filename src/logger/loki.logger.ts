import 'dotenv/config';
import winston from 'winston';
// import LokiTransport from 'winston-loki';
// import { decodeEnv } from '../utils/decodeEnv.utils';

export const lokiLogger = winston.createLogger({
  level: 'debug',
  format: winston.format.combine(
    winston.format.timestamp({
      format: () =>
        new Date().toLocaleString('en-IN', {
          timeZone: 'Asia/Kolkata',
        }),
    }),
    winston.format.json(),
  ),
  transports: [
    // new LokiTransport({
    //   host: `${decodeEnv(process.env.LOKI_HOST)}`,
    //   labels: { app: 'workday-add-auth' },
    //   json: true,
    //   batching: false,
    //   replaceTimestamp: true,
    //   onConnectionError: (err) => console.error('Loki connection error:', err),
    //   basicAuth: `${decodeEnv(process.env.LOKI_USERNAME)}:${decodeEnv(process.env.LOKI_PASSWORD)}`,
    // }),
    new winston.transports.Console(),
  ],
});
