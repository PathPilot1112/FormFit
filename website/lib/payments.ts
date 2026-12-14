import DodoPayments from 'dodopayments';

/** Server-only Dodo Payments helpers. Keep the API key out of the browser. */

export const isPaymentsConfigured = Boolean(process.env.DODO_PAYMENTS_API_KEY);

export function dodoEnvironment(): 'test_mode' | 'live_mode' {
  return process.env.DODO_PAYMENTS_ENVIRONMENT === 'live_mode'
    ? 'live_mode'
    : 'test_mode';
}

export function createDodoClient(): DodoPayments {
  return new DodoPayments({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY ?? '',
    webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
    environment: dodoEnvironment(),
  });
}

/** Maps a plan code from the plans table to a Dodo product ID. */
export function productIdForPlan(planCode: string): string | null {
  if (planCode === 'pro_yearly' || planCode === 'pro-yearly') {
    return process.env.DODO_PRODUCT_ID_PRO_YEARLY ?? null;
  }
  if (planCode === 'pro') {
    return (
      process.env.DODO_PRODUCT_ID_PRO ??
      process.env.DODO_PRODUCT_ID_PRO_MONTHLY ??
      null
    );
  }
  return null;
}

/** Maps a Dodo product ID back to a plan code. */
export function planCodeForProduct(productId: string | undefined): string | null {
  if (!productId) return null;
  if (
    productId === process.env.DODO_PRODUCT_ID_PRO ||
    productId === process.env.DODO_PRODUCT_ID_PRO_MONTHLY
  ) {
    return 'pro';
  }
  if (productId === process.env.DODO_PRODUCT_ID_PRO_YEARLY) {
    return 'pro_yearly';
  }
  return null;
}
