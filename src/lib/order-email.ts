import 'server-only';
import { getSettings } from './catalog';
import { sendEmail } from './email';
import { formatDateTime, formatPrice } from './format';
import { SITE_NAME, SITE_URL } from './seo';
import { createServiceClient } from './supabase/server';
import type { Order, OrderItem, SiteSettings } from './types';

/** Order confirmation email, sent automatically to the customer when an order is placed. */

// Email images and links need the public address. On Vercel, fall back to the production domain.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '';
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ? SITE_URL : vercelUrl || SITE_URL;

const BRAND = '#9b0100';
const INK = '#1f1a17';
const SOFT = '#6b625c';
const LINE = '#eee6dc';

const esc = (value: unknown) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function orderConfirmationEmail(order: Order & { items: OrderItem[] }, settings: SiteSettings) {
  const money = (n: number) => formatPrice(Number(n), settings.currency);
  const cod = order.payment_method === 'cod';
  const first = order.customer_name.split(' ')[0] || order.customer_name;
  const whatsapp = settings.whatsapp || settings.phone;

  const rows = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid ${LINE};">
          <div style="font-weight:600;color:${INK};">${esc(i.product_name)}</div>
          <div style="font-size:13px;color:${SOFT};">${esc(i.color)} · ${esc(i.size)} · Qty ${i.quantity}</div>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid ${LINE};text-align:right;font-weight:600;white-space:nowrap;">${money(i.line_total)}</td>
      </tr>`,
    )
    .join('');

  const payment = cod
    ? `<p style="margin:0;">Please keep <b>${money(order.total)}</b> ready in cash. You pay the courier when your parcel arrives.</p>`
    : `<p style="margin:0 0 8px;">Please transfer <b>${money(order.total)}</b> and send the receipt on WhatsApp with your order number <b>${esc(order.order_number)}</b>.</p>
       <p style="margin:0;white-space:pre-line;font-size:13px;color:${SOFT};">${esc(settings.bankDetails)}</p>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Order ${esc(order.order_number)}</title></head>
<body style="margin:0;padding:0;background:#f7f3ee;font-family:Arial,Helvetica,sans-serif;color:${INK};">
  <div style="display:none;max-height:0;overflow:hidden;">Thank you! Your order ${esc(order.order_number)} for ${money(order.total)} has been received.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f3ee;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">
        <tr><td style="background:${BRAND};height:6px;"></td></tr>
        <tr><td align="center" style="padding:28px 24px 8px;">
          <img src="${BASE_URL}/brand/logo-sm.png" width="170" alt="${SITE_NAME}" style="display:block;width:170px;height:auto;border:0;">
        </td></tr>
        <tr><td style="padding:8px 32px 0;text-align:center;">
          <h1 style="margin:12px 0 6px;font-size:24px;color:${INK};">Thank you for your order, ${esc(first)}!</h1>
          <p style="margin:0;color:${SOFT};font-size:15px;">We have received your order and will call or WhatsApp you to confirm it before dispatch.</p>
        </td></tr>
        <tr><td style="padding:24px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf7f2;border-radius:10px;">
            <tr>
              <td style="padding:14px 16px;font-size:13px;color:${SOFT};">Order number<br><b style="font-size:16px;color:${BRAND};">${esc(order.order_number)}</b></td>
              <td style="padding:14px 16px;font-size:13px;color:${SOFT};text-align:right;">Placed<br><b style="font-size:14px;color:${INK};">${esc(formatDateTime(order.created_at))}</b></td>
            </tr>
          </table>
        </td></tr>
        <tr><td style="padding:20px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">${rows}
            <tr><td style="padding:12px 0 2px;color:${SOFT};">Subtotal</td><td style="padding:12px 0 2px;text-align:right;">${money(order.subtotal)}</td></tr>
            <tr><td style="padding:2px 0 10px;color:${SOFT};">Delivery</td><td style="padding:2px 0 10px;text-align:right;">${Number(order.shipping_fee) ? money(order.shipping_fee) : 'Free'}</td></tr>
            <tr><td style="padding:10px 0;border-top:2px solid ${BRAND};font-weight:700;font-size:16px;">Total</td><td style="padding:10px 0;border-top:2px solid ${BRAND};text-align:right;font-weight:700;font-size:16px;color:${BRAND};">${money(order.total)}</td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:16px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.55;">
            <tr>
              <td valign="top" width="50%" style="padding:12px 12px 12px 0;">
                <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${SOFT};font-weight:700;margin-bottom:6px;">Delivery address</div>
                ${esc(order.customer_name)}<br>${esc(order.address)}<br>${esc(order.city)} ${esc(order.postal_code)}<br>${esc(order.phone)}
              </td>
              <td valign="top" width="50%" style="padding:12px 0 12px 12px;">
                <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${SOFT};font-weight:700;margin-bottom:6px;">Payment</div>
                ${cod ? 'Cash on delivery' : 'Bank transfer'}
              </td>
            </tr>
          </table>
        </td></tr>
        <tr><td style="padding:8px 32px 0;font-size:14px;line-height:1.55;">
          <div style="border-left:3px solid ${BRAND};padding:4px 0 4px 14px;">${payment}</div>
        </td></tr>
        <tr><td align="center" style="padding:28px 32px 8px;">
          <a href="${BASE_URL}/track-order" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-weight:700;padding:12px 28px;border-radius:999px;font-size:14px;">Track your order</a>
        </td></tr>
        <tr><td style="padding:20px 32px 28px;text-align:center;font-size:12px;line-height:1.6;color:${SOFT};">
          Questions? Reply to this email or WhatsApp us on ${esc(whatsapp)}.<br>
          Unworn items with tags can be exchanged within 7 days of delivery.<br><br>
          <b style="color:${INK};">${SITE_NAME}</b> · ${esc(settings.address)}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = [
    `Thank you for your order, ${first}!`,
    '',
    `Order number: ${order.order_number}`,
    `Placed: ${formatDateTime(order.created_at)}`,
    '',
    ...order.items.map((i) => `- ${i.product_name} (${i.color}, ${i.size}) x${i.quantity}: ${money(i.line_total)}`),
    '',
    `Subtotal: ${money(order.subtotal)}`,
    `Delivery: ${Number(order.shipping_fee) ? money(order.shipping_fee) : 'Free'}`,
    `Total: ${money(order.total)}`,
    '',
    `Delivery address: ${order.customer_name}, ${order.address}, ${order.city} ${order.postal_code ?? ''}, ${order.phone}`,
    cod ? `Payment: cash on delivery. Please keep ${money(order.total)} ready.` : `Payment: bank transfer.\n${settings.bankDetails}`,
    '',
    `Track your order: ${BASE_URL}/track-order`,
    `Questions? WhatsApp ${whatsapp} or reply to this email.`,
    '',
    SITE_NAME,
  ].join('\n');

  return { subject: `Order ${order.order_number} confirmed - ${SITE_NAME}`, html, text };
}

/** Loads the order and emails the customer. Never throws (the order is already saved). */
export async function sendOrderConfirmation(orderId: string): Promise<boolean> {
  try {
    const [{ data }, settings] = await Promise.all([
      createServiceClient().from('orders').select('*, items:order_items(*)').eq('id', orderId).maybeSingle(),
      getSettings(),
    ]);
    if (!data) return false;
    const order = data as Order & { items: OrderItem[] };
    const email = orderConfirmationEmail(order, settings);
    // ORDER_ALERT_EMAIL (optional) gets a hidden copy of every confirmation.
    const bcc = process.env.ORDER_ALERT_EMAIL?.trim() || undefined;
    return await sendEmail({ to: order.email, replyTo: settings.email || undefined, bcc, ...email });
  } catch (error) {
    console.error('order confirmation email failed', error instanceof Error ? error.message : error);
    return false;
  }
}
