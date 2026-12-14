import { fail, ok, rateLimited, readJson } from '@/lib/api';
import { hasServiceRole } from '@/lib/supabase/env';
import { createServiceClient } from '@/lib/supabase/server';
import { contactSchema, firstError } from '@/lib/validation';

/** POST /api/contact — save a contact-form message. It shows up in Dashboard -> Messages. */
export async function POST(request: Request) {
  if (rateLimited(request, 'contact', 5)) return fail(429, 'Too many messages. Please wait a minute.');
  const parsed = contactSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail(400, firstError(parsed.error));

  const { website: _honeypot, ...message } = parsed.data;
  if (!hasServiceRole()) return ok({ saved: false, demo: true }, { status: 201 });

  const { error } = await createServiceClient()
    .from('messages')
    .insert({ ...message, phone: message.phone || null, subject: message.subject || null });
  if (error) {
    console.error('contact insert failed', error.message);
    return fail(500, 'Could not send your message. Please try WhatsApp instead.');
  }
  return ok({ saved: true }, { status: 201 });
}
