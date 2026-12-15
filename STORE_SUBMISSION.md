# FormFit store submission pack (Microsoft Edge Add-ons / Chrome Web Store)

Last updated: 15 December 2026
Extension version: 1.0.0
Package to upload: `extension/formfit-extension/dist/extension-zip.zip`
Store logo (300x300): `extension/store-assets/store-logo-300.png`

---

## 1. Version notes (paste in the "Version notes" box on the next step)

```
FormFit 1.0.0 - first release

- Crop and compress exam photos and signatures to the exact size and file-size rules of 52 exams (SSC, UPSC, NEET UG, JEE Main, GATE, banking and more).
- Live size and file-size check before and after compression.
- All image work runs inside the browser. Photos and signatures are not uploaded.
- Sign in with email and password, or with Google.
- Free plan: 3 photo checks in total and 4 exams (SSC CGL, UPSC CSE, NEET UG, JEE Main).
- Pro plan: all exams and unlimited checks.
- Links to the website for plans, privacy policy, uninstall steps and feedback.
- Uses the live website https://formfit-coral.vercel.app for sign-in and plan checks.
```

---

## 2. Notes to Reviewer (paste in the "Notes for certification" / "Notes to reviewer" box)

```
FormFit needs an account. Please use one of these test accounts (email + password sign-in):

Free plan account:
  Email: reviewer.free@formfit.app
  Password: FormFitFree#2026

Pro plan account:
  Email: reviewer.pro@formfit.app
  Password: FormFitPro#2026

Please sign in with the email and password form. Do not use the Google button for testing.

How to test:
1. Click the FormFit icon in the toolbar to open the popup.
2. Sign in with the Free plan account.
3. Pick an exam and an image type (photo or signature), then choose any JPEG or PNG image.
   - Free plan shows only 4 exams: SSC CGL, UPSC CSE, NEET UG, JEE Main.
4. Click the compress button. The popup crops and compresses the image in the browser, shows the check result and a Download button. Each finished compression uses one check.
5. After 3 finished compressions, the Free account is blocked and shows an upgrade message.
6. Sign out, then sign in with the Pro plan account.
   - All 52 exams are in the Exam list.
   - Compressions are not limited.

Website (optional): https://formfit-coral.vercel.app
- Sign in with the same test account to see the dashboard and plans.
- After the first sign in, the website asks for a phone number (use any 10-digit number, for example 9876543210) and a target exam.
- Feedback page: https://formfit-coral.vercel.app/feedback
- Privacy policy: https://formfit-coral.vercel.app/privacy
- Uninstall steps: https://formfit-coral.vercel.app/uninstall
```

---

## 3. Store listing fields

- Name: `FormFit`
- Short description: `Crop and compress exam photos and signatures to exact size rules. Photos stay in your browser.`
- Full description:

```
FormFit prepares exam photos and signatures for online application forms.

Choose your exam, choose photo or signature, and pick an image. FormFit crops the image to the required size, compresses it to the required file size and checks the result. Then you can download the finished image.

- 52 exam presets: SSC, UPSC, NEET UG, JEE Main, GATE, banking and more.
- Shows the required dimensions and file size for each exam.
- Shows which rules the image passes or fails.
- Images are processed only in your browser. FormFit does not upload your photo or signature.
- Free plan: 3 photo checks in total and 4 exams.
- Pro plan: all exams and unlimited checks, from Rs 99 per month or Rs 799 per year.

FormFit needs a free account to use the extension. You can sign in with email and password or with Google.
```

- Category: Productivity (or Tools)
- Language: English
- Website: `https://formfit-coral.vercel.app`
- Privacy policy URL: `https://formfit-coral.vercel.app/privacy`
- Support URL / contact: `https://formfit-coral.vercel.app/feedback` and `support@formfit.app`

### Permissions justification

- `identity`: used for Google sign-in from the extension.
- `storage`: keeps the sign-in session in the browser.
- `https://*.supabase.co/*`: user sign-in and account session (Supabase Auth).
- `https://formfit-coral.vercel.app/*`: asks the FormFit website if the signed-in user can do a photo check (plan limit).

### Data practices (privacy disclosure)

- Images are processed in the browser and are never uploaded or collected.
- Collected data: email address, name, sign-in provider, plan, and photo-check usage (exam name and time, no image, no file name). Used only for account sign-in and plan limits.
- Data is not sold, not used for ads, and not used for credit checks.
- No remote code. All code is inside the package.

---

## 4. Before you click Submit (user checks)

1. Live website must be the new build. In Vercel, set `NEXT_PUBLIC_SITE_URL=https://formfit-coral.vercel.app` and redeploy the latest commit. Check that the pricing page shows Rs 99 / Rs 799 and Free = 3 checks.
2. In Supabase (Authentication > URL Configuration), set Site URL to `https://formfit-coral.vercel.app` (not localhost) and add redirect URLs:
   - `https://formfit-coral.vercel.app/auth/callback`
   - `http://localhost:3000/auth/callback` (only for local work)
   If the live callback URL is missing, Supabase sends Google sign-in to localhost:3000 and puts the access token in the URL. The site code now always asks for the live callback in production and removes the token from the address bar. The email + password test accounts work now.
3. Add the Google redirect URL of the installed extension in Supabase and Google Cloud if Google sign-in in the extension will be tested: `https://<extension-id>.chromiumapp.org/supabase`. The extension ID is known after the first upload to the store.
4. Upload screenshots. They are missing from the repo. Need at least one 1280x800 or 640x480 PNG/JPEG of the popup (sign-in screen, exam list and result screen). Edge also accepts a 300x300 logo, ready at `extension/store-assets/store-logo-300.png`.
5. Use the zip at `extension/formfit-extension/dist/extension-zip.zip`. It was rebuilt on 15 Dec 2026 and includes the corrected key, live URL and manifest.

---

## 5. Test account facts (verified 15 Dec 2026)

- `reviewer.free@formfit.app` - email confirmed, plan Free, usage 0 of 3, live API returned `plan.code = free`.
- `reviewer.pro@formfit.app` - email confirmed, plan Pro Yearly, unlimited checks, live API returned `plan.code = pro_yearly`.
- Both accounts sign in with email + password on the live Supabase project.
- If the reviewer uses all 3 free checks, reset the `usage` rows for `reviewer.free@formfit.app` before a new review.
