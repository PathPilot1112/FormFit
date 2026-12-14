/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

const { withSentryConfig } = require('@sentry/nextjs/config');

module.exports = withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  // Keep the build quiet unless it runs in CI.
  silent: !process.env.CI,
  // Do not fail a local build when no Sentry login is present.
  telemetry: false,
  widenClientFileUpload: false,
  tunnelRoute: '/sentry-tunnel',
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
});
