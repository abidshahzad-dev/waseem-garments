import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';

/**
 * Sends email through one of two providers, whichever is set up:
 *   1. Resend (https://resend.com):  RESEND_API_KEY
 *   2. Any SMTP server (e.g. Gmail with an app password, Zoho, Hostinger):
 *      SMTP_HOST, SMTP_PORT (465 or 587), SMTP_USER, SMTP_PASS
 * EMAIL_FROM sets the sender, e.g. "Waseem Garments <orders@waseemgarments.com>".
 * With neither set, emails are skipped (logged), so the shop still works.
 */

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  bcc?: string;
}

const env = (name: string) => process.env[name]?.trim() ?? '';

export function emailProvider(): 'resend' | 'smtp' | null {
  if (env('RESEND_API_KEY')) return 'resend';
  if (env('SMTP_HOST') && env('SMTP_USER') && env('SMTP_PASS')) return 'smtp';
  return null;
}

function fromAddress(): string {
  return env('EMAIL_FROM') || (env('SMTP_USER') ? `Waseem Garments <${env('SMTP_USER')}>` : 'Waseem Garments <onboarding@resend.dev>');
}

let transport: Transporter | null = null;

/** Returns true when the email was handed to the provider. Never throws. */
export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const provider = emailProvider();
  if (!provider) {
    console.info(`email skipped (no RESEND_API_KEY or SMTP settings): "${message.subject}"`);
    return false;
  }
  try {
    if (provider === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromAddress(),
          to: [message.to],
          subject: message.subject,
          html: message.html,
          text: message.text,
          ...(message.replyTo ? { reply_to: message.replyTo } : {}),
          ...(message.bcc ? { bcc: [message.bcc] } : {}),
        }),
      });
      if (!res.ok) {
        console.error('resend email failed', res.status, (await res.text()).slice(0, 300));
        return false;
      }
      return true;
    }
    const port = Number(env('SMTP_PORT') || 465);
    transport ??= nodemailer.createTransport({
      host: env('SMTP_HOST'),
      port,
      secure: port === 465,
      auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
    });
    await transport.sendMail({ from: fromAddress(), ...message });
    return true;
  } catch (error) {
    console.error('email failed', error instanceof Error ? error.message : error);
    return false;
  }
}
