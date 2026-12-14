'use client';

/**
 * Last-resort error screen. It replaces the root layout, so the site styles
 * and fonts may not load here. All styles below are inline on purpose.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F8F9FB',
          color: '#191C1D',
          fontFamily:
            '"Plus Jakarta Sans", system-ui, -apple-system, Segoe UI, sans-serif',
          textAlign: 'center',
          padding: '48px 24px',
        }}
      >
        <main style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
          <p
            style={{
              margin: 0,
              fontSize: 12,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#70787C',
              fontWeight: 600,
            }}
          >
            Error 500
          </p>

          <img
            src="/error-illustration.jpg"
            alt="Illustration of a caveman standing between stone rocks"
            style={{ width: '100%', maxWidth: 380, height: 'auto', borderRadius: 12 }}
          />

          <h1
            style={{
              margin: 0,
              fontFamily: 'Newsreader, Georgia, serif',
              fontWeight: 400,
              fontSize: 32,
              lineHeight: '38px',
              letterSpacing: '-0.6px',
            }}
          >
            The app could not load
          </h1>

          <p style={{ margin: 0, fontSize: 16, lineHeight: '26px', color: '#40484B' }}>
            A full page reload usually fixes this. Your files never leave your
            device, so nothing was uploaded.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                border: 'none',
                cursor: 'pointer',
                background: '#004352',
                color: '#FFFFFF',
                padding: '14px 32px',
                borderRadius: 9999,
                fontSize: 15,
                fontWeight: 600,
                fontFamily: 'inherit',
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                border: '1px solid #BFC8CC',
                color: '#191C1D',
                padding: '14px 32px',
                borderRadius: 9999,
                fontSize: 15,
                fontWeight: 600,
                textDecoration: 'none',
                fontFamily: 'inherit',
              }}
            >
              Go to home
            </a>
          </div>

          {error.digest ? (
            <p style={{ margin: 0, fontSize: 12, color: '#70787C', fontFamily: 'monospace' }}>
              Reference: {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
