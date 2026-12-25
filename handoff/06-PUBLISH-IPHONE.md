# 6. Publish on the App Store (iPhone)

You need: the café's **Apple Developer Program** membership (99 USD per year), and the app building with Expo.

## A. One-time setup

1. In **App Store Connect** (appstoreconnect.apple.com): **Apps → + → New App**.
   - Name: **Living Room Coffeehouse**
   - Bundle ID: `com.livingroomcafe.app`
   - Primary language: English (U.S.)
   - SKU: `livingroom-app`
2. In the Apple Developer account, create the **Apple Pay merchant ID** `merchant.com.livingroomcafe.app` and connect it to Stripe (Stripe dashboard → Settings → Apple Pay).
3. In the project: `eas login`, then `eas build:configure`.

## B. Build and upload

```sh
eas build --platform ios --profile production     # makes the iPhone app file
eas submit --platform ios                          # uploads it to App Store Connect / TestFlight
```

EAS asks for the Apple account the first time and can create the signing certificates for you. Say yes.

## C. Test with TestFlight first

- The build shows up in **TestFlight**. Add the café staff as testers.
- Place real orders against the Toast **sandbox**, then 1–2 real orders against production.
- A TestFlight build is **not** released to the App Store automatically. You send it for review yourself (step E).

## D. Fill in the store page (App Store Connect → your app)

| Item | What to put |
| --- | --- |
| Screenshots | 6.9" iPhone (and 6.5" if asked): Home, Order, a dish, Checkout, Rewards (tier card), Account |
| Description | Short and true: order ahead, pickup, dine in, delivery, House Key Rewards |
| Keywords | coffee, café, San Diego, SDSU, order ahead, rewards |
| Support URL | Café website contact page |
| Privacy Policy URL | **Required.** Café website `/privacy` (see 09) |
| Category | Food & Drink |
| Age rating | Fill in the questionnaire (no mature content) |
| **App Privacy** ("nutrition label") | Declare what we collect: phone, name, email (optional), birthday (optional), location (while using, to find a café), purchase history, delivery address. Used for: app functionality, account. Not used for tracking. |
| **Sign-in info for the reviewer** | A **test phone number and a fixed code** that works without a real text (build this "review account" into the server). Apple can't review an app it can't sign into. |
| Review notes | "Payments are for food and drinks picked up or delivered from our café (physical goods), so we use Apple Pay and cards through Stripe, not in-app purchase." |

## E. Send for review

Choose the build → **Add for Review → Submit**. Review usually takes from a day to a few days.

## Common reasons Apple rejects, and how we already avoid them

| Rejection | Why we're fine |
| --- | --- |
| Account deletion missing | Account → **Delete my account**, inside the app. |
| Payments for physical goods through in-app purchase | We use Apple Pay / cards. Apple's rule 3.1.3(e) *requires* this for goods used outside the app. |
| Reviewer can't sign in | Give the review phone number + code in review notes. |
| Asks for location or notifications too early | Location: our explainer first, "while using" only. Notifications: only after the first order. |
| ⚠ Login wall before browsing | **Watch this one.** If Apple objects that the menu needs a sign-in, let people browse the menu and sign in at checkout (see 09). |

## Updates later

Bump the version in `app.json`, then run the same two commands. Small JavaScript-only fixes can go out instantly with `eas update`. Anything that changes native code or permissions needs a new review.
