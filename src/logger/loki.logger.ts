import 'dotenv/config';
import winston from 'winston';
import LokiTransport from 'winston-loki';
import { decodeEnv } from '../utils/decodeEnv.utils';

const createLokiLogger = (options: {
  host: string;
  username: string;
  password: string;
  app: string;
  connectionErrorLabel: string;
}) =>
  winston.createLogger({
    level: 'debug',
    format: winston.format.json(),
    transports: [
      new LokiTransport({
        host: options.host,
        labels: { app: options.app },
        json: true,
        batching: false,
        replaceTimestamp: true,
        onConnectionError: (err) =>
          console.error(`${options.connectionErrorLabel}:`, err),
        basicAuth: `${options.username}:${options.password}`,
      }),
      // new winston.transports.Console(),
    ],
  });

export const lokiLogger = createLokiLogger({
  host: decodeEnv(process.env.LOKI_HOST),
  username: decodeEnv(process.env.LOKI_USERNAME),
  password: decodeEnv(process.env.LOKI_PASSWORD),
  app: 'workday-add-auth',
  connectionErrorLabel: 'Loki connection error',
});

export const s3LokiLogger = createLokiLogger({
  host: decodeEnv(process.env.LOKI_S3_HOST),
  username: decodeEnv(process.env.LOKI_S3_USERNAME),
  password: decodeEnv(process.env.LOKI_S3_PASSWORD),
  app: 'workday-events-s3',
  connectionErrorLabel: 'S3 Loki connection error',
});
