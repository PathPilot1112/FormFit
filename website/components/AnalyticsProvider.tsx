'use client';

import { useEffect, useState, type ReactNode } from 'react';
import posthog from 'posthog-js';
import { PostHogProvider } from 'posthog-js/react';
import {
  identifyAnalytics,
  initAnalytics,
  resetAnalytics,
} from '@/lib/analytics';
import { useAuth } from '@/lib/auth-context';

/**
 * Starts PostHog and connects the Supabase user to the PostHog person.
 * Without NEXT_PUBLIC_POSTHOG_KEY this does nothing.
 */
export default function AnalyticsProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const { user, plan } = useAuth();

  useEffect(() => {
    setReady(initAnalytics());
  }, []);

  useEffect(() => {
    if (!ready) return;

    if (user) {
      identifyAnalytics(user.id, {
        email: user.email,
        name: user.user_metadata?.full_name ?? user.user_metadata?.name,
        provider: user.app_metadata?.provider,
        plan: plan?.code ?? 'free',
      });
    } else {
      resetAnalytics();
    }
  }, [ready, user, plan?.code]);

  return <PostHogProvider client={posthog}>{children}</PostHogProvider>;
}
