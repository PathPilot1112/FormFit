import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  createDodoClient,
  isPaymentsConfigured,
  productIdForPlan,
} from '@/lib/payments';
import { isCurrencyCode } from '@/lib/currency';

export const runtime = 'nodejs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * Creates a Dodo Payments checkout session for the signed in user.
 * Body: { planCode: "pro", yearly?: boolean }
 */
export async function POST(request: Request) {
  if (!isPaymentsConfigured) {
    return NextResponse.json(
      { error: 'Payments are not set up yet. Add DODO_PAYMENTS_API_KEY.' },
      { status: 503 },
    );
  }

  const authorization = request.headers.get('authorization') ?? '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';

  if (!token || !supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  const user = userData.user;

  if (userError || !user?.email) {
    return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  }

  let body: { planCode?: string; yearly?: boolean; currency?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    // Empty body is fine; it falls back to the monthly Pro plan.
  }

  const planCode = body.yearly ? 'pro_yearly' : (body.planCode ?? 'pro');
  const productId = productIdForPlan(planCode);

  if (!productId) {
    return NextResponse.json(
      { error: 'That plan has no Dodo product ID set. Add DODO_PRODUCT_ID_PRO.' },
      { status: 503 },
    );
  }

  const origin = request.headers.get('origin') ?? new URL(request.url).origin;

  try {
    const client = createDodoClient();
    const session = await client.checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: {
        email: user.email,
        name:
          (user.user_metadata?.full_name as string | undefined) ??
          (user.user_metadata?.name as string | undefined),
      },
      // Dodo needs Adaptive Currency on to honour this. Without it the field
      // is ignored and the product currency is charged.
      billing_currency:
        body.currency && isCurrencyCode(body.currency) ? body.currency : undefined,
      return_url: process.env.DODO_PAYMENTS_RETURN_URL ?? `${origin}/checkout/success`,
      metadata: {
        supabase_user_id: user.id,
        plan_code: planCode,
      },
    });

    return NextResponse.json({ url: session.checkout_url });
  } catch (error) {
    console.error('checkoutSessions.create:', error);
    return NextResponse.json(
      { error: 'Could not start checkout. Try again in a moment.' },
      { status: 502 },
    );
  }
}
