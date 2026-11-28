import nodemailer from 'nodemailer';
import { env } from './env';
import { logger } from '../common/logger';

// ─── Mail Transporter ─────────────────────────────────────────────────────────
export const mailer = nodemailer.createTransport({
  host:   env.SMTP_HOST,
  port:   env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

// Verify connection on startup (non-blocking)
mailer.verify().then(() => {
  logger.info('✅ Mail transporter ready');
}).catch((err) => {
  logger.warn('⚠️  Mail transporter not configured:', err.message);
});

// ─── Email Helpers ────────────────────────────────────────────────────────────
interface MailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendMail = async (options: MailOptions): Promise<void> => {
  await mailer.sendMail({ from: env.SMTP_FROM, ...options });
};

