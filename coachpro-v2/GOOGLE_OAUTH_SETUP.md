# Google OAuth — CoachPro

## Scope of this first integration

This change adds **Sign in with Google** through Supabase Auth. It does not yet connect Google Calendar, Drive, Sheets, Gmail, or Contacts. Those services require separate scopes, consent, token handling, and privacy decisions.

Google sign-in is accepted only when the resulting Supabase player profile can be linked to an existing USMA player record using the existing server-side email-linking RPC. A new Google identity that cannot be linked is signed out and shown a clear message. Existing coach profiles may sign in if their Google identity is linked to the same verified email by Supabase.

## Google Cloud Console

1. Open Google Cloud Console and select/create the project used for CoachPro.
2. Configure the OAuth consent screen / Google Auth Platform with the app name and support contact.
3. Create an OAuth client ID of type **Web application**.
4. Add this Authorized JavaScript origin:
   - `https://hafidtougbasket.vercel.app`
5. Add the Supabase callback URI shown in Supabase Authentication → Sign In / Providers → Google. For this project it should be:
   - `https://zwlatbukmunifussdber.supabase.co/auth/v1/callback`
6. Save the Client ID and Client Secret.

Do not paste the Client Secret into GitHub, the HTML file, Vercel public environment variables, or this chat.

## Supabase configuration

In the active USMA Supabase project (`zwlatbukmunifussdber`):

1. Open Authentication → Sign In / Providers → Google.
2. Enable Google.
3. Paste the Google Web Client ID and Client Secret into the provider settings.
4. Save the provider configuration.
5. In Authentication → URL Configuration, keep the production Site URL:
   - `https://hafidtougbasket.vercel.app`
6. Add the exact application redirect URL to the redirect allow list:
   - `https://hafidtougbasket.vercel.app/`

Do not enable this provider on a preview connected to production data. Vercel preview hosts are deliberately blocked from the production Supabase API by the application guard.

## Test checklist

- Existing coach account: Google sign-in returns to CoachPro and keeps the coach role.
- Existing USMA player email: Google sign-in links only the matching player record.
- Unregistered Google email: app signs the user out and shows the roster-email instruction.
- Email/password login remains available.
- Player RLS remains unchanged; player stays read-only.
- Preview host cannot call the production Supabase API.
- Verify sign-out and reload/session restoration on desktop and iPhone Chrome.

## Security notes

- The browser uses only the existing Supabase publishable key.
- Google Client Secret stays in Supabase provider configuration.
- No Google access token is persisted by this first integration.
- No database schema, RLS policy, production data, or storage object is changed by this feature.
