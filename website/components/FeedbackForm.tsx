'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { displayName } from '@/lib/profile';

const kinds = [
  { value: 'bug', label: 'Something is broken' },
  { value: 'idea', label: 'An idea or request' },
  { value: 'billing', label: 'Plan or payment' },
  { value: 'account', label: 'My account or data' },
  { value: 'other', label: 'Other' },
];

/** Sends one feedback message to the admins. */
export default function FeedbackForm() {
  const { session, user, profile } = useAuth();
  const [kind, setKind] = useState('bug');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  // Fill the fields for a signed-in user so they can type less.
  useEffect(() => {
    if (!user) return;
    setEmail((current) => current || (user.email ?? ''));
    setName((current) => current || profile?.full_name || displayName(user));
  }, [user, profile]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (message.trim().length < 5) {
      setError('Please write a few words first.');
      return;
    }

    setBusy(true);
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({
          kind,
          name: name.trim() || null,
          email: email.trim() || null,
          message: message.trim(),
          page: window.location.pathname,
        }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(body.error ?? 'Could not send your message. Try again.');
        setBusy(false);
        return;
      }
      setSent(true);
      setMessage('');
    } catch {
      setError('Could not send your message. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm p-8 flex flex-col gap-3"
      >
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Thank you. Your message is with the admin team.
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          We read every note. If you left an email, we reply there.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="self-start mt-2 border border-light-outline-variant px-6 py-2.5 rounded-full font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high transition-colors cursor-pointer"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label
          htmlFor="kind"
          className="font-label text-label-sm text-light-on-surface-variant"
        >
          What is this about?
        </label>
        <select
          id="kind"
          value={kind}
          onChange={(event) => setKind(event.target.value)}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm px-3 py-3 font-body text-body-md"
        >
          {kinds.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="name"
            className="font-label text-label-sm text-light-on-surface-variant"
          >
            Your name (optional)
          </label>
          <input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm px-3 py-3 font-body text-body-md"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="email"
            className="font-label text-label-sm text-light-on-surface-variant"
          >
            Email for a reply (optional)
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={160}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm px-3 py-3 font-body text-body-md"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="message"
          className="font-label text-label-sm text-light-on-surface-variant"
        >
          Your message
        </label>
        <textarea
          id="message"
          required
          rows={6}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={4000}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-sm px-3 py-3 font-body text-body-md"
          placeholder="What happened, and what did you expect?"
        />
      </div>

      {error ? (
        <p role="alert" className="font-body text-body-md text-light-error">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="self-start inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container px-8 py-3 rounded-full font-label text-label-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {busy ? 'Sending...' : 'Send feedback'}
      </button>
    </form>
  );
}
