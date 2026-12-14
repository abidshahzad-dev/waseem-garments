import { fail, ok, rateLimited, readJson } from '@/lib/api';
import { hasServiceRole } from '@/lib/supabase/env';
import { createServiceClient } from '@/lib/supabase/server';
import { firstError, newsletterSchema } from '@/lib/validation';

/** POST /api/newsletter — add an email to the subscriber list. */
export async function POST(request: Request) {
  if (rateLimited(request, 'newsletter', 5)) return fail(429, 'Too many attempts. Please wait a minute.');
  const parsed = newsletterSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail(400, firstError(parsed.error));
  if (!hasServiceRole()) return ok({ subscribed: true, demo: true }, { status: 201 });

  const { error } = await createServiceClient()
    .from('subscribers')
    .upsert({ email: parsed.data.email.toLowerCase() }, { onConflict: 'email', ignoreDuplicates: true });
  if (error) {
    console.error('subscribe failed', error.message);
    return fail(500, 'Could not subscribe right now.');
  }
  return ok({ subscribed: true }, { status: 201 });
}
