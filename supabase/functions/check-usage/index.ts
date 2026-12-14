// Supabase Edge Function: check-usage
// ---------------------------------------------------------------
// The extension calls this function before every compression.
// It checks the login token, counts the user's uses in the last
// 24 hours and, if allowed, records one new use.
//
// Deploy with:
//   supabase functions deploy check-usage
// Optional secret:
//   supabase secrets set DAILY_LIMIT=25
// ---------------------------------------------------------------

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  // Browsers send an OPTIONS request before the real POST.
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json({ error: 'Use POST.' }, 405);
  }

  // 1. Read the Supabase login token sent by the extension.
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace(/^Bearer\s+/i, '');
  if (!token) {
    return json({ error: 'Missing login token.' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !anonKey || !serviceKey) {
    return json({ error: 'Server is not configured.' }, 500);
  }

  // 2. Check that the token belongs to a real user.
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) {
    return json({ error: 'Invalid or expired session.' }, 401);
  }

  const limit = Number(Deno.env.get('DAILY_LIMIT') ?? '25');
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  // The service role client is used only on the server, never in the extension.
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 3. Count this user's uses in the last 24 hours.
  const { count, error: countError } = await admin
    .from('usage_events')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userData.user.id)
    .gte('created_at', since);

  if (countError) {
    return json({ error: 'Could not check usage.' }, 500);
  }

  const used = count ?? 0;
  if (used >= limit) {
    return json({ allowed: false, remaining: 0, limit }, 429);
  }

  // 4. Record this use.
  const { error: insertError } = await admin
    .from('usage_events')
    .insert({ user_id: userData.user.id });

  if (insertError) {
    return json({ error: 'Could not record usage.' }, 500);
  }

  return json(
    { allowed: true, remaining: Math.max(0, limit - used - 1), limit },
    200,
  );
});
