# FormFit login + security setup

This folder holds the Supabase backend for the extension:

- `migrations/0001_usage_events.sql` — table that records each compression.
- `functions/check-usage/index.ts` — Edge Function that verifies the login and
  enforces the daily limit.

The extension gives **one free compress per install**. After that it asks the
user to sign in with **Gmail (Google)** or **email + password**. Every
signed-in compress calls `check-usage` first.

## 1. Create a Supabase project

1. Go to <https://supabase.com/dashboard> and create a new project.
2. Open **Project Settings → API** and copy:
   - Project URL
   - `anon` public key

## 2. Create the database table

Open **SQL Editor**, paste the contents of
`migrations/0001_usage_events.sql`, and run it.

## 3. Turn on the login providers

Open **Authentication → Providers**.

### Email

- Enable **Email**.
- For quick testing, turn **Confirm email** off. If you leave it on, the user
  must confirm the email in a browser before signing in inside the extension.

### Google (Gmail)

1. In <https://console.cloud.google.com>, create an OAuth client of type
   **Web application**.
2. Add this **Authorized redirect URI** (from your Supabase project):
   `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. Copy the Client ID and Client Secret into Supabase's Google provider.

## 4. Allow the extension redirect URL

The extension signs in with Google using:

```
https://<extension-id>.chromiumapp.org/supabase
```

1. Build and load the extension once (see step 6) to get its ID.
2. Open the extension card in `chrome://extensions` and copy the ID.
3. In Supabase open **Authentication → URL Configuration** and add
   `https://<extension-id>.chromiumapp.org/supabase` to **Redirect URLs**.
4. Add `chrome-extension://<extension-id>` to **Redirect URLs** as well.

## 5. Deploy the Edge Function

Install the Supabase CLI, then from the repo root:

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push                 # or run the SQL in the dashboard
supabase functions deploy check-usage
# Optional: signed-in users get 25 compressions per 24 hours
supabase secrets set DAILY_LIMIT=25
```

The function uses the automatic `SUPABASE_URL`, `SUPABASE_ANON_KEY` and
`SUPABASE_SERVICE_ROLE_KEY` secrets, so you do not add those yourself.

## 6. Configure and build the extension

```bash
cd extension/formfit-extension
copy .env.example .env      # Windows
# then edit .env with your Project URL and anon key
npm install
npm run build
```

Load the `extension/formfit-extension/dist` folder with **Load unpacked** in
`chrome://extensions`.

## How the limit works

1. The user's first compress is allowed and saved in the extension with
   `localStorage` (`formfit_free_use_v1`).
2. After that the popup shows the login card.
3. After login, each compress calls `check-usage`.
4. The Edge Function:
   - verifies the Supabase access token,
   - counts `usage_events` from the last 24 hours,
   - returns `429` if the user reached `DAILY_LIMIT`,
   - otherwise inserts a new row and returns `{ allowed: true, remaining }`.

## Notes

- The `anon` key is safe to ship in the extension. The `service_role` key stays
  only inside the Edge Function.
- `Daily limit` is a fair-use guard. Change it with
  `supabase secrets set DAILY_LIMIT=100`.
- Before `.env` is filled in, the extension shows a "Login is not configured"
  message and the server check is skipped so local UI development still works.
