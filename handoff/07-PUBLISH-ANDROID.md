# 7. Publish on Google Play (Android)

You need: the café's **Google Play Console** account, as an **Organization** (25 USD once).

## A. One-time setup

1. In **Play Console**: **Create app**.
   - Name: **Living Room Coffeehouse**
   - Language: English (US)
   - App (not game), Free.
2. Package name: `com.livingroomcafe.app` (set in `app.json`; it can never change later).
3. Make a **Google Service Account key** so Expo can upload for you (Expo's guide: "Creating a Google Service Account key"). Upload the key in the Expo dashboard.

## B. Build and upload

```sh
eas build --platform android --profile production   # makes the .aab file Google Play needs
eas submit --platform android                        # uploads it to the track you choose
```

- The **first** upload: create the app in Play Console first.
- Start with the **Internal testing** track (café staff), then Production.

## C. Fill in "App content" (Play Console → Policy → App content)

| Item | What to put |
| --- | --- |
| Privacy policy | Café website `/privacy` |
| **Data safety** form | Same data as Apple's list: phone, name, email (optional), birthday (optional), approximate and precise location (in use), purchase history, address. Encrypted in transit. Users can request deletion. |
| **Data deletion** | Answer the data deletion questions **and** give a **web link** where people can ask to delete their account without the app. Make a simple page on the café website: `/delete-account` (form → our server). |
| App access | Give the review phone number + fixed code |
| Ads | No ads |
| Target audience | 13+ (not designed for children) |
| Content rating | Fill in the questionnaire |
| Financial features | None (we sell food; Stripe handles payment) |

## D. Store listing

- Short description (80 characters)
- Full description
- Icon 512 × 512
- Feature graphic 1024 × 500
- Phone screenshots (Home, Order, dish, Checkout, Rewards, Account)

## E. Send to review

**Production → Create new release →** choose the uploaded build **→ Review → Start rollout**. Use a staged rollout: 20% first, then 100%.

## Target Android version

Google Play requires new apps and updates to target a recent Android version: Android 16 (API 36) from August 31, 2026. Current Expo SDKs already target API 36, so stay on a current Expo SDK.
