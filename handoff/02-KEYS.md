# 2. The keys: what they are, where they come from, where they go

## Read this first

- **There are no real keys in this folder.** Real keys do not exist until the café's accounts are approved (01-ACCOUNTS.md). They are passwords: whoever has them can place orders and charge cards as the café.
- **Never** email them, paste them in chat, put them in the phone app, or save them in GitHub.
- Toast's own rule is that the client secret is like a password and must never be sent by email.
- Keep the master copy in the café's password manager (1Password, Bitwarden or similar).

## The two key files

| File | Goes on | Holds | Secret? |
| --- | --- | --- | --- |
| [`keys/server.env.example`](keys/server.env.example) | **The server only** | Toast, Stripe, Twilio, database, signing keys | **YES, all of it** |
| [`keys/app.env.example`](keys/app.env.example) | The phone app | Server address, Stripe *publishable* key, app IDs | No, these are public by design |

## How to fill them in

1. Make a copy of `server.env.example` and call it `.env`. Do this on the server, or in the hosting company's "Environment variables" screen.
2. For each line, follow the note above it: where to get the value.
3. Paste the value after the `=` sign. No spaces, no quotes.
4. Do the same with `app.env.example`. Copy it to `app/.env` in the phone app project.
5. `.env` files are already in `.gitignore`, so they can't be uploaded to GitHub by accident. Don't remove that line.

## Where each key comes from

| Key | Where to get it |
| --- | --- |
| `TOAST_CLIENT_ID`, `TOAST_CLIENT_SECRET` | Given by the Toast integrations team once the café is approved as an integration partner. The secret is shown **once**; save it straight into the password manager. |
| `TOAST_API_HOST` | Toast tells you this: a sandbox host for testing, the production host for real orders. |
| `TOAST_RESTAURANT_GUID_*` | One per café (College Area, La Jolla, Rancho). Toast lists them; Toast's docs call it the restaurant GUID / Toast-Restaurant-External-ID. |
| `TOAST_APP_PAYMENT_TYPE_GUID` | In Toast Web, the café creates an "other" payment type called **Living Room App**; copy its ID. |
| `TOAST_LOYALTY_SHARED_SECRET` | Agreed with Toast when setting up the loyalty integration (Toast calls our server at the register). |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe dashboard → Developers → API keys / Webhooks. Use `sk_test_…` while testing, `sk_live_…` at launch. |
| `STRIPE_PUBLISHABLE_KEY` (app) | Stripe dashboard → Developers → API keys (`pk_test_…` / `pk_live_…`). Safe in the app. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, `TWILIO_MESSAGING_SERVICE_SID` | Twilio console → Account info, Verify → Services, Messaging → Services. |
| `DATABASE_URL` | The hosting company gives it when you create the Postgres database. |
| `SESSION_SIGNING_KEY` | Make one: run `openssl rand -hex 32` and paste the result. |
| `EXPO_PROJECT_ID` (app) | expo.dev → your project → Project ID. |

## If a key leaks

1. Rotate it straight away: Toast, Stripe and Twilio all have a "rotate" or "roll" button.
2. Paste the new value into the server's environment variables and restart the server.
3. Tell the café owner.
