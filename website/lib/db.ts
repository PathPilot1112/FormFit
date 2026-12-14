import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { avatarUrl, displayName, providerLabel } from '@/lib/profile';

/** Row shapes for the four Supabase tables. See supabase/schema.sql. */

export interface PlanRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  price_cents: number;
  currency: string;
  billing_interval: string;
  monthly_check_limit: number | null;
  features: string[];
  is_active: boolean;
  created_at: string;
}

export interface UserRow {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  target_exam: string | null;
  provider: string | null;
  role: 'user' | 'admin' | string;
  plan_id: string | null;
  subscription_status: string;
  dodo_customer_id: string | null;
  dodo_subscription_id: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface LoginRow {
  id: number;
  user_id: string;
  email: string | null;
  provider: string | null;
  user_agent: string | null;
  logged_in_at: string;
}

export interface UsageRow {
  id: number;
  user_id: string;
  action: string;
  count: number;
  exam: string | null;
  meta: Record<string, unknown>;
  created_at: string;
}

export interface FeedbackRow {
  id: number;
  user_id: string | null;
  kind: string;
  name: string | null;
  email: string | null;
  message: string;
  page: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface UsageSummary {
  checksThisMonth: number;
  presetsThisMonth: number;
  totalEvents: number;
  lastUsedAt: string | null;
}

function monthStart(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

function fail(scope: string, error: { message: string }): Error {
  return new Error(`${scope}: ${error.message}`);
}

/** Creates the users row for a new login, then returns it with its plan. */
export async function loadAccount(
  user: User,
): Promise<{ profile: UserRow | null; plan: PlanRow | null }> {
  if (!supabase) return { profile: null, plan: null };

  const { error: upsertError } = await supabase.from('users').upsert(
    {
      id: user.id,
      email: user.email ?? null,
      full_name: displayName(user),
      avatar_url: avatarUrl(user),
      provider: providerLabel(user),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id', ignoreDuplicates: true },
  );

  // A missing table or a missing SQL grant must not block sign in.
  if (upsertError && upsertError.code !== '23505') {
    console.warn('users.upsert:', upsertError.message);
  }

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .maybeSingle<UserRow>();

  if (profileError) {
    console.warn('users.select:', profileError.message);
    return { profile: null, plan: null };
  }

  const plan = await fetchPlanById(profile?.plan_id ?? null);
  return { profile, plan };
}

export async function fetchPlanById(planId: string | null): Promise<PlanRow | null> {
  if (!supabase) return null;

  if (planId) {
    const { data } = await supabase
      .from('plans')
      .select('*')
      .eq('id', planId)
      .maybeSingle<PlanRow>();
    if (data) return data;
  }

  const { data } = await supabase
    .from('plans')
    .select('*')
    .eq('code', 'free')
    .maybeSingle<PlanRow>();
  return data ?? null;
}

export async function fetchPlans(): Promise<PlanRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('plans')
    .select('*')
    .order('price_cents', { ascending: true })
    .returns<PlanRow[]>();
  if (error) throw fail('plans', error);
  return data ?? [];
}

export async function updateMyProfile(
  userId: string,
  patch: {
    full_name?: string;
    avatar_url?: string;
    phone?: string;
    target_exam?: string;
  },
): Promise<UserRow> {
  if (!supabase) throw new Error('Supabase is not set up.');
  const { data, error } = await supabase
    .from('users')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select('*')
    .single<UserRow>();
  if (error) throw fail('users.update', error);
  return data;
}

/** One login row per browser tab session, not one per page view. */
export async function recordLogin(user: User): Promise<void> {
  if (!supabase || typeof window === 'undefined') return;

  const flag = `formfit:login:${user.id}`;
  try {
    if (window.sessionStorage.getItem(flag)) return;
    window.sessionStorage.setItem(flag, '1');
  } catch {
    // Storage can be blocked; a login row is not worth failing for.
  }

  const { error } = await supabase.from('login').insert({
    user_id: user.id,
    email: user.email ?? null,
    provider: providerLabel(user),
    user_agent: window.navigator.userAgent.slice(0, 250),
  });
  if (error) console.warn('login.insert:', error.message);
}

export async function recordUsage(
  userId: string,
  action: 'photo_check' | 'preset_open' | 'preset_saved',
  options: { count?: number; exam?: string; meta?: Record<string, unknown> } = {},
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('usage').insert({
    user_id: userId,
    action,
    count: Math.max(1, Math.round(options.count ?? 1)),
    exam: options.exam ?? null,
    meta: options.meta ?? {},
  });
  if (error) console.warn('usage.insert:', error.message);
}

export async function fetchUsageSummary(userId: string): Promise<UsageSummary> {
  const empty: UsageSummary = {
    checksThisMonth: 0,
    presetsThisMonth: 0,
    totalEvents: 0,
    lastUsedAt: null,
  };
  if (!supabase) return empty;

  const { data, error } = await supabase
    .from('usage')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', monthStart())
    .order('created_at', { ascending: false })
    .limit(500)
    .returns<UsageRow[]>();

  if (error) {
    console.warn('usage.select:', error.message);
    return empty;
  }

  const rows = data ?? [];
  let checks = 0;
  let presets = 0;
  for (const row of rows) {
    if (row.action === 'photo_check') checks += row.count;
    if (row.action === 'preset_saved') presets += row.count;
  }

  return {
    checksThisMonth: checks,
    presetsThisMonth: presets,
    totalEvents: rows.length,
    lastUsedAt: rows[0]?.created_at ?? null,
  };
}

/* ------------------------------------------------------------------------ */
/* Admin queries. The policies in supabase/schema.sql decide who can read.   */
/* ------------------------------------------------------------------------ */

export async function adminListUsers(): Promise<UserRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)
    .returns<UserRow[]>();
  if (error) throw fail('users', error);
  return data ?? [];
}

export async function adminListLogins(): Promise<LoginRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('login')
    .select('*')
    .order('logged_in_at', { ascending: false })
    .limit(100)
    .returns<LoginRow[]>();
  if (error) throw fail('login', error);
  return data ?? [];
}

export async function adminListUsage(): Promise<UsageRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('usage')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)
    .returns<UsageRow[]>();
  if (error) throw fail('usage', error);
  return data ?? [];
}

export async function adminListFeedback(): Promise<FeedbackRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('feedback')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)
    .returns<FeedbackRow[]>();
  if (error) throw fail('feedback', error);
  return data ?? [];
}

export async function adminSetUserRole(
  userId: string,
  role: 'user' | 'admin',
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not set up.');
  const { error } = await supabase
    .from('users')
    .update({ role, updated_at: new Date().toISOString() })
    .eq('id', userId);
  if (error) throw fail('users.role', error);
}

export async function adminSetUserPlan(
  userId: string,
  planId: string,
  subscriptionStatus: string,
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not set up.');
  const { error } = await supabase
    .from('users')
    .update({
      plan_id: planId,
      subscription_status: subscriptionStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);
  if (error) throw fail('users.plan', error);
}

export async function adminSavePlan(
  plan: Pick<PlanRow, 'code' | 'name' | 'price_cents' | 'currency' | 'features'> & {
    id?: string;
    description?: string;
    monthly_check_limit?: number | null;
    is_active?: boolean;
  },
): Promise<void> {
  if (!supabase) throw new Error('Supabase is not set up.');
  const row = {
    code: plan.code,
    name: plan.name,
    description: plan.description ?? null,
    price_cents: plan.price_cents,
    currency: plan.currency,
    features: plan.features,
    monthly_check_limit: plan.monthly_check_limit ?? null,
    is_active: plan.is_active ?? true,
  };
  const { error } = plan.id
    ? await supabase.from('plans').update(row).eq('id', plan.id)
    : await supabase.from('plans').insert(row);
  if (error) throw fail('plans.save', error);
}
