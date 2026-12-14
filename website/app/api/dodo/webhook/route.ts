import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createDodoClient, planCodeForProduct } from '@/lib/payments';

export const runtime = 'nodejs';

/**
 * Dodo Payments webhook. Verifies the signature, then keeps the users row
 * (plan, subscription status, customer ids) in sync.
 */
export async function POST(request: Request) {
  if (!process.env.DODO_PAYMENTS_WEBHOOK_KEY) {
    return NextResponse.json(
      { error: 'Webhook is not set up. Add DODO_PAYMENTS_WEBHOOK_KEY.' },
      { status: 503 },
    );
  }

  const rawBody = await request.text();

  let event: {
    type: string;
    timestamp?: string;
    data?: Record<string, unknown>;
  };

  try {
    const client = createDodoClient();
    event = client.webhooks.unwrap(rawBody, {
      headers: {
        'webhook-id': request.headers.get('webhook-id') ?? '',
        'webhook-signature': request.headers.get('webhook-signature') ?? '',
        'webhook-timestamp': request.headers.get('webhook-timestamp') ?? '',
      },
    }) as unknown as typeof event;
  } catch (error) {
    console.error('Dodo webhook signature check failed:', error);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!serviceKey || !supabaseUrl) {
    console.error('Dodo webhook: SUPABASE_SERVICE_ROLE_KEY is missing.');
    return NextResponse.json({ received: true });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const data = (event.data ?? {}) as Record<string, unknown>;
  const metadata = (data.metadata ?? {}) as Record<string, unknown>;
  const customer = (data.customer ?? {}) as Record<string, unknown>;

  let userId = typeof metadata.supabase_user_id === 'string'
    ? metadata.supabase_user_id
    : null;

  const email =
    typeof customer.email === 'string'
      ? customer.email
      : typeof data.customer_email === 'string'
        ? data.customer_email
        : null;

  if (!userId && email) {
    const { data: row } = await admin
      .from('users')
      .select('id, plan_id')
      .eq('email', email)
      .maybeSingle<{ id: string; plan_id: string | null }>();
    userId = row?.id ?? null;
  }

  if (!userId) {
    console.warn('Dodo webhook: no matching user for', event.type);
    return NextResponse.json({ received: true });
  }

  const type = event.type;
  const planCode =
    (typeof metadata.plan_code === 'string' ? metadata.plan_code : null) ??
    planCodeForProduct(
      typeof data.product_id === 'string' ? data.product_id : undefined,
    );

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (typeof data.subscription_id === 'string') {
    patch.dodo_subscription_id = data.subscription_id;
  }
  if (typeof data.customer_id === 'string') {
    patch.dodo_customer_id = data.customer_id;
  }
  if (typeof data.next_billing_date === 'string') {
    patch.current_period_end = data.next_billing_date;
  }

  const active =
    type === 'subscription.active' ||
    type === 'subscription.renewed' ||
    type === 'subscription.updated' ||
    type === 'subscription.plan_changed' ||
    type === 'subscription.unpaused' ||
    type === 'payment.succeeded';

  const ended =
    type === 'subscription.cancelled' ||
    type === 'subscription.expired' ||
    type === 'subscription.failed';

  if (active) {
    patch.subscription_status = 'active';
    if (planCode) {
      const { data: plan } = await admin
        .from('plans')
        .select('id')
        .eq('code', planCode === 'pro_yearly' ? 'pro' : planCode)
        .maybeSingle<{ id: string }>();
      if (plan?.id) patch.plan_id = plan.id;
    }
  } else if (
    type === 'subscription.past_due' ||
    type === 'subscription.on_hold' ||
    type === 'subscription.paused'
  ) {
    patch.subscription_status = 'past_due';
  } else if (ended) {
    patch.subscription_status = 'cancelled';
    const { data: freePlan } = await admin
      .from('plans')
      .select('id')
      .eq('code', 'free')
      .maybeSingle<{ id: string }>();
    if (freePlan?.id) patch.plan_id = freePlan.id;
  }

  const { error } = await admin.from('users').update(patch).eq('id', userId);

  if (error) {
    console.error('Dodo webhook update failed:', error.message);
    return NextResponse.json({ error: 'Could not save the event.' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
