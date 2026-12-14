import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Usage gate for the browser extension.
 *
 * POST /api/usage/check
 *   Headers: Authorization: Bearer <supabase access token>
 *   Body:    { exam?: string, record?: boolean }
 *
 * It reads the plan limit (plans.monthly_check_limit), counts the usage rows
 * (all rows for Free, this month for paid plans) and blocks the call when the
 * limit is reached.
 * With record: true it also adds one usage row.
 *
 * A null monthly_check_limit means unlimited.
 */

// The extension runs from chrome-extension://, so it needs CORS.
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, content-type',
  'Access-Control-Max-Age': '86400',
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

function monthStart(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

  if (!url || !anonKey || !serviceKey) {
    return json({ error: 'Usage check is not set up yet.' }, 503);
  }

  const authorization = request.headers.get('authorization') ?? '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return json({ error: 'Sign in first.' }, 401);

  const authClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } = await authClient.auth.getUser(token);
  const user = userData.user;
  if (userError || !user) return json({ error: 'Sign in first.' }, 401);

  let body: { exam?: string; record?: boolean } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    // An empty body is fine.
  }

  // Service role: the limit count must see all rows, and the insert must
  // not depend on per-row policies.
  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // The plan comes from the users row, so admin changes apply at once.
  const { data: profile, error: profileError } = await admin
    .from('users')
    .select('plan_id')
    .eq('id', user.id)
    .maybeSingle<{ plan_id: string | null }>();

  if (profileError) {
    console.error('usage check users.select:', profileError.message);
    return json({ error: 'Could not read the account.' }, 500);
  }

  let planCode = 'free';
  let planName = 'Free';
  let limit: number | null = 5;

  if (profile?.plan_id) {
    const { data: plan } = await admin
      .from('plans')
      .select('code, name, monthly_check_limit')
      .eq('id', profile.plan_id)
      .maybeSingle<{ code: string; name: string; monthly_check_limit: number | null }>();
    if (plan) {
      planCode = plan.code ?? planCode;
      planName = plan.name ?? planName;
      limit = plan.monthly_check_limit ?? null;
    }
  } else {
    const { data: plan } = await admin
      .from('plans')
      .select('code, name, monthly_check_limit')
      .eq('code', 'free')
      .maybeSingle<{ code: string; name: string; monthly_check_limit: number | null }>();
    if (plan) {
      planCode = plan.code ?? planCode;
      planName = plan.name ?? planName;
      limit = plan.monthly_check_limit ?? null;
    }
  }

  // Free is a one-time trial, so it counts all rows. Paid plans reset each
  // month.
  let usageQuery = admin
    .from('usage')
    .select('count')
    .eq('user_id', user.id)
    .eq('action', 'photo_check');
  if (planCode !== 'free') usageQuery = usageQuery.gte('created_at', monthStart());

  const { data: rows, error: usageError } = await usageQuery.limit(2000);

  if (usageError) {
    console.error('usage check usage.select:', usageError.message);
    return json({ error: 'Could not read usage.' }, 500);
  }

  let used = 0;
  for (const row of rows ?? []) used += Number(row.count ?? 1);

  if (limit !== null && used >= limit) {
    return json(
      {
        allowed: false,
        used,
        limit,
        remaining: 0,
        plan: { code: planCode, name: planName },
      },
      429,
    );
  }

  if (body.record) {
    const { error: insertError } = await admin.from('usage').insert({
      user_id: user.id,
      action: 'photo_check',
      count: 1,
      exam: body.exam ?? null,
      meta: { source: 'extension' },
    });
    if (insertError) {
      console.error('usage check usage.insert:', insertError.message);
      return json({ error: 'Could not save usage.' }, 500);
    }
    used += 1;
  }

  return json({
    allowed: true,
    used,
    limit,
    remaining: limit === null ? null : Math.max(0, limit - used),
    plan: { code: planCode, name: planName },
  });
}
