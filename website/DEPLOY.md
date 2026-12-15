# FormFit deployment

Short list of what to set and where. Do the steps in order.

## 1. Supabase

1. Open the SQL Editor and run `supabase/schema.sql`. This creates `plans`,
   `users`, `login`, `usage` and `feedback`, adds the access rules, and sets the
   prices: Free 3 checks a month, Pro Monthly ₹99, Pro Yearly ₹799.
2. Authentication → URL Configuration:
   - Site URL: `https://formfit-coral.vercel.app` (not localhost)
   - Redirect URLs: `https://formfit-coral.vercel.app/auth/callback`
     and, only for local work, `http://localhost:3000/auth/callback`
   - If Site URL or the live callback URL is missing, Supabase sends Google
     sign-in to localhost:3000 with the access token in the URL.
   - For the extension, add `https://<extension-id>.chromiumapp.org/supabase`
     after you load the extension and read its ID.
3. Sign in on the site once, then run:
   `update public.users set role = 'admin' where email = 'you@example.com';`
4. Project Settings → API: copy the URL, the anon key and the service role key.

## 2. Website (Vercel)

1. Add the project. Root directory is `website` when you deploy the whole repo.
2. Add the variables from `.env.example`. The site runs without the optional
   ones, but sign in needs Supabase, and payments need Dodo.
3. Set `NEXT_PUBLIC_SITE_URL` to `https://formfit-coral.vercel.app`. It feeds the
   sitemap, the share card and the store links. The code uses the same address
   when this variable is not set.
4. After the first deploy, add the live address to Supabase redirect URLs.
5. Dodo Payments → Developer → Webhooks: endpoint
   `https://formfit-coral.vercel.app/api/dodo/webhook`, events `subscription.active`,
   `subscription.updated`, `subscription.renewed`, `subscription.paused`,
   `subscription.cancelled`, `subscription.expired`, `payment.succeeded`.
6. Dodo → Products: make "Pro Monthly" (₹99, month) and "Pro Yearly"
   (₹799, year, marked best value). Copy both product IDs into
   `DODO_PRODUCT_ID_PRO` and `DODO_PRODUCT_ID_PRO_YEARLY`.
7. Paste the store listing links into `NEXT_PUBLIC_EDGE_STORE_URL` and the
   others. Until then the home page shows "coming soon".

## 3. Extension build

```bash
cd extension/formfit-extension
cp .env.example .env      # then fill the values
npm run build             # writes dist/
```

The `.env` needs:

- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`: same project as the site.
- `VITE_API_URL`: the live site address,
  `https://formfit-coral.vercel.app`. The extension asks
  `/api/usage/check` here for the plan limit.

The archive for the stores is the **content of `dist/`** as a zip. The
`manifest.json` inside `dist/` must be at the top level of the zip.

## 4. Edge Add-ons and Chrome Web Store

Both stores take the same Chrome Manifest V3 zip.

Prepare these items before you submit:

- Store icon: `public/formfit-mark-128.png` (PNG, 128 × 128).
- Screenshots: at least one 1280 × 800 image of the popup.
- Short description: 132 characters or less.
- Long description: what it does, and that photos never leave the browser.
- Privacy policy URL: `https://formfit-coral.vercel.app/privacy`.
- Support or contact URL: `https://formfit-coral.vercel.app/feedback`.
- Home page: `https://formfit-coral.vercel.app`.

Justify these permissions in the listing form:

- `identity`: Google sign in for the account.
- `storage`: keeps the sign-in session inside the extension.
- `https://*.supabase.co/*`: reads and writes the account and usage rows.
- `https://formfit-coral.vercel.app/*`: reads the plan limit for the user.

Edge Partner Center: <https://partner.microsoft.com/dashboard/microsoftedge>
Chrome Web Store: <https://chrome.google.com/webstore/devconsole>

## 5. Check before launch

1. Sign in with email and with Google on the site.
2. Load the extension, sign in, and run one check. The dashboard usage count
   must go up by one.
3. Use 3 checks on a Free account. The fourth check must show the limit message.
4. Buy Pro Monthly with a Dodo test key, then check `users.plan_id` and
   `subscription_status` in Supabase.
5. Send one feedback message. It must show in `/admin` → Feedback.
