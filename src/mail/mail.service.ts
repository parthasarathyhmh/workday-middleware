import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { decodeEnv } from 'src/utils/decodeEnv.utils';

export type BackupFailureAttempt = {
  attempt: number;
  startedAt: Date | string;
  error: string;
};

export type BackupFailureAlertPayload = {
  jobLabel: string;
  traceId: string;
  maxAttempts: number;
  attempts: BackupFailureAttempt[];
};

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private transporter = nodemailer.createTransport({
    host: decodeEnv(process.env.SMTP_HOST),
    port: Number(decodeEnv(process.env.SMTP_PORT)),
    secure: decodeEnv(process.env.SMTP_SECURE) === 'true',
    auth: {
      user: decodeEnv(process.env.SMTP_USERNAME),
      pass: decodeEnv(process.env.SMTP_PASSWORD),
    },
  });

  async sendMail(
    to: string | string[],
    subject: string,
    html: string,
  ): Promise<boolean> {
    try {
      await this.transporter.sendMail({
        from: decodeEnv(process.env.SMTP_FROM),
        to,
        subject,
        html,
      });

      return true;
    } catch (error) {
      this.logger.error(
        `Email sending failed: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      );

      return false;
    }
  }

  async sendBackupFailureAlert(
    to: string | string[],
    subject: string,
    payload: BackupFailureAlertPayload,
  ): Promise<boolean> {
    return this.sendMail(to, subject, this.buildBackupFailureHtml(payload));
  }

  formatIST(date: Date | string = new Date()): string {
    const value = date instanceof Date ? date : new Date(date);

    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(value);
  }

  buildBackupFailureHtml(payload: BackupFailureAlertPayload): string {
    const reportedAt = this.formatIST();
    const attemptRows = payload.attempts
      .map(
        (item) => `
          <tr>
            <td style="padding: 10px 12px; border: 1px solid #e5e7eb; text-align: center;">${item.attempt}</td>
            <td style="padding: 10px 12px; border: 1px solid #e5e7eb;">${this.formatIST(item.startedAt)}</td>
            <td style="padding: 10px 12px; border: 1px solid #e5e7eb; color: #b91c1c;">${this.escapeHtml(item.error)}</td>
          </tr>
        `,
      )
      .join('');

    return `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Workday Backup Failure Alert</title>
        </head>
        <body style="margin: 0; padding: 24px; background-color: #f3f4f6; font-family: Arial, Helvetica, sans-serif; color: #111827;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 640px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
            <tr>
              <td style="padding: 20px 24px; background-color: #b91c1c; color: #ffffff;">
                <div style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.9;">Workday BFF Middleware</div>
                <h1 style="margin: 8px 0 0; font-size: 22px; font-weight: 700;">Backup Job Failed</h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 24px;">
                <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6;">
                  The scheduled backup job could not be completed after <strong>${payload.maxAttempts}</strong> retry attempts.
                </p>

                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 20px; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 10px 12px; width: 34%; background-color: #f9fafb; border: 1px solid #e5e7eb; font-weight: 600;">Job Name</td>
                    <td style="padding: 10px 12px; border: 1px solid #e5e7eb;">${this.escapeHtml(payload.jobLabel)}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 12px; background-color: #f9fafb; border: 1px solid #e5e7eb; font-weight: 600;">Reported At (IST)</td>
                    <td style="padding: 10px 12px; border: 1px solid #e5e7eb;">${reportedAt}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 12px; background-color: #f9fafb; border: 1px solid #e5e7eb; font-weight: 600;">Trace ID</td>
                    <td style="padding: 10px 12px; border: 1px solid #e5e7eb; font-family: Consolas, monospace;">${this.escapeHtml(payload.traceId)}</td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 12px; background-color: #f9fafb; border: 1px solid #e5e7eb; font-weight: 600;">Status</td>
                    <td style="padding: 10px 12px; border: 1px solid #e5e7eb; color: #b91c1c; font-weight: 600;">All ${payload.maxAttempts} attempts failed</td>
                  </tr>
                </table>

                <h2 style="margin: 0 0 12px; font-size: 16px;">Retry Attempt Errors</h2>
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse; font-size: 14px;">
                  <thead>
                    <tr>
                      <th style="padding: 10px 12px; border: 1px solid #e5e7eb; background-color: #f9fafb; text-align: center;">Attempt</th>
                      <th style="padding: 10px 12px; border: 1px solid #e5e7eb; background-color: #f9fafb; text-align: left;">Started At (IST)</th>
                      <th style="padding: 10px 12px; border: 1px solid #e5e7eb; background-color: #f9fafb; text-align: left;">Error Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${attemptRows}
                  </tbody>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding: 16px 24px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; line-height: 1.5;">
                This is an automated alert from WD BFF Middleware. Please review the corresponding Loki logs using the trace ID above.
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
