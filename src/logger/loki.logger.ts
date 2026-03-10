import 'dotenv/config';
import winston from 'winston';
import LokiTransport from 'winston-loki';

export const lokiLogger = winston.createLogger({
  level: 'debug',
  format: winston.format.json(),
  transports: [
    new LokiTransport({
      host: `${process.env.LOKI_HOST}`,
      labels: { app: 'workday-add-auth' },
      json: true,
      batching: false,
      replaceTimestamp: true,
      onConnectionError: (err) => console.error('Loki connection error:', err),
    }),
    new winston.transports.Console(),
  ],
});
