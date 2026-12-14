import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const KINDS = new Set(['bug', 'idea', 'billing', 'account', 'other']);

/**
 * Stores one feedback message in the public.feedback table.
 * The service role key writes the row, so the table can keep reads admin-only.
 */
export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: 'Feedback is not set up yet.' },
      { status: 503 },
    );
  }

  let body: {
    kind?: string;
    name?: string | null;
    email?: string | null;
    message?: string;
    page?: string | null;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Send a valid message.' }, { status: 400 });
  }

  const message = (body.message ?? '').trim();
  if (message.length < 5) {
    return NextResponse.json(
      { error: 'Please write a few words first.' },
      { status: 400 },
    );
  }
  if (message.length > 4000) {
    return NextResponse.json({ error: 'That message is too long.' }, { status: 400 });
  }

  const kind = body.kind && KINDS.has(body.kind) ? body.kind : 'other';
  const email = (body.email ?? '').trim().slice(0, 160) || null;
  const name = (body.name ?? '').trim().slice(0, 80) || null;
  const page = (body.page ?? '').trim().slice(0, 120) || null;

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Attach the account when the request carries a valid token.
  let userId: string | null = null;
  const authorization = request.headers.get('authorization') ?? '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (token) {
    const { data } = await admin.auth.getUser(token);
    userId = data.user?.id ?? null;
  }

  const { error } = await admin.from('feedback').insert({
    user_id: userId,
    kind,
    name,
    email,
    message,
    page,
    user_agent: request.headers.get('user-agent')?.slice(0, 300) ?? null,
  });

  if (error) {
    console.error('feedback.insert:', error.message);
    return NextResponse.json(
      { error: 'Could not save your message. Try again.' },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
