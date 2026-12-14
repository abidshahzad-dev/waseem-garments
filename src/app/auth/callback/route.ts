import { NextResponse } from 'next/server';
import { createSessionClient } from '@/lib/supabase/server';

/** Supabase email links (password reset) land here; we swap the one-time code for a session cookie. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const nextParam = url.searchParams.get('next') ?? '/admin';
  const next = nextParam.startsWith('/admin') ? nextParam : '/admin';

  if (code) {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL('/admin/login', url.origin));
}
