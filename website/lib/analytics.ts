import posthog from 'posthog-js';

const projectKey =
  process.env.NEXT_PUBLIC_POSTHOG_KEY ??
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ??
  '';

const host =
  process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com';

export const isAnalyticsConfigured = projectKey.startsWith('phc_');

let initialized = false;

/** Starts PostHog once, in the browser only. */
export function initAnalytics(): boolean {
  if (!isAnalyticsConfigured || typeof window === 'undefined') return false;
  if (initialized) return true;
  initialized = true;

  posthog.init(projectKey, {
    api_host: host,
    // The App Router swaps pages without a full load.
    capture_pageview: 'history_change',
    person_profiles: 'identified_only',
    autocapture: true,
    disable_session_recording: true,
  });

  return true;
}

export function identifyAnalytics(
  id: string,
  properties?: Record<string, unknown>,
): void {
  if (!isAnalyticsConfigured) return;
  posthog.identify(id, properties);
}

export function resetAnalytics(): void {
  if (!isAnalyticsConfigured) return;
  posthog.reset();
}

export function capture(
  event: string,
  properties?: Record<string, unknown>,
): void {
  if (!isAnalyticsConfigured) return;
  posthog.capture(event, properties);
}
