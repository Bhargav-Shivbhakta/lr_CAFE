# Living Room Coffeehouse app: start here

This folder is everything the people building and publishing the app need. Read the files in number order. Each one is short and says exactly what to do.

## What you are building

A phone app for **Living Room Coffeehouse** (College Area / SDSU, La Jolla, Rancho San Diego) for **iPhone and Android**, published on the **App Store** and **Google Play**.

People choose a café, sign in with their phone number, order (pickup, dine in or delivery), pay, follow their order, earn points in **House Key Rewards** (Copper, Brass and Gold Key tiers), and manage their account and order history.

- **How it should look and behave:** the live clickable mockup. Copy it exactly. <https://claude.ai/artifact/S56xmNyedYRyYua4CrcsRY>
- **What must be in it:** [FEATURES.md](FEATURES.md). 66 features, all checked in the mockup.
- **The rules behind every screen:** `design-system/RULES.md`.
- **How the parts fit together:** `ARCHITECTURE.md`.

## The important thing to understand first

The mockup is a **web page that shows the design**. It uses sample data: no real orders, payments, points or texts.

The real app has **three parts**:

```
  ┌─────────────────────┐        ┌──────────────────────────┐        ┌──────────────────────┐
  │  1. THE PHONE APP    │  ───►  │  2. OUR SERVER            │  ───►  │  3. OTHER COMPANIES   │
  │  (Expo / React       │  ◄───  │  (rewards + orders hub)   │  ◄───  │  Toast (orders, menu) │
  │   Native, iPhone +   │        │  holds ALL secret keys    │        │  Stripe (payments)    │
  │   Android)           │        │  holds points & accounts  │        │  Twilio (text codes)  │
  └─────────────────────┘        └──────────────────────────┘        └──────────────────────┘
```

- The **phone app** only talks to **our server**. It never holds a secret key.
- **Our server** talks to Toast, Stripe and Twilio, and keeps everyone's points, tiers and order history.
- **Toast** is the café's register and kitchen system. Orders from the app arrive there like any other order.

## Who does what

| Step | Who | File |
| --- | --- | --- |
| 1. Open the accounts (Apple, Google, Toast, Stripe, Twilio, Expo) | **The café owner** (the accounts must be in the café's name) | [01-ACCOUNTS.md](01-ACCOUNTS.md) |
| 2. Get the keys and put them in the right place | Owner + developer | [02-KEYS.md](02-KEYS.md) |
| 3. Build the phone app | Developer | [03-BUILD-THE-APP.md](03-BUILD-THE-APP.md) |
| 4. Connect Toast (menu, prices, orders, rewards at the register) | Developer | [04-TOAST.md](04-TOAST.md) |
| 5. Build the rewards server | Developer | [05-REWARDS-SERVER.md](05-REWARDS-SERVER.md) |
| 6. Publish on the App Store | Developer + owner | [06-PUBLISH-IPHONE.md](06-PUBLISH-IPHONE.md) |
| 7. Publish on Google Play | Developer + owner | [07-PUBLISH-ANDROID.md](07-PUBLISH-ANDROID.md) |
| 8. Phones it must work on | Developer | [08-DEVICES.md](08-DEVICES.md) |
| 9. Laws and store rules | **Owner + a lawyer** | [09-LAWS-AND-POLICIES.md](09-LAWS-AND-POLICIES.md) |
| 10. Decisions only the café can make | **Owner** | [10-CAFE-DECISIONS.md](10-CAFE-DECISIONS.md) |
| 11. Final checklist before launch | Everyone | [11-LAUNCH-CHECKLIST.md](11-LAUNCH-CHECKLIST.md) |

## What's already done and can be reused as-is

These are plain JavaScript "engines" with no screen code. Copy them into the app and server unchanged. They are tested.

| Engine | What it decides | Test |
| --- | --- | --- |
| `engine/bag-engine.js` | What happens when someone taps Add (straight in, or open the dish page) | `npm run test:bag` |
| `engine/checkout-engine.js` | Prices, tax, tip, rewards, promos, what blocks an order | `npm run test:checkout` |
| `engine/delivery-engine.js` | Is the address complete and inside 3.5 miles | `npm run test:delivery` |
| `engine/rewards-engine.js` | Tiers, next reward, double points, birthday, "add $X to unlock" | `npm run test:rewards` |
| `engine/search-engine.js` | Menu search (passes 10,250 test questions) | `npm run qa:search` |
| `engine/options.js` | Drink and food options, "Make it a meal", "Add a drink" | covered by the screen check |

Run every check with one command: `npm run check`. All of them pass today.

## Rules that must never be broken

1. **No secret key ever goes inside the phone app.** Keys live only on the server (see 02-KEYS.md).
2. **No card number ever touches our app or server.** Stripe's own form takes the card.
3. **Engines decide, screens show, data holds facts.** No screen does its own math.
4. **One door into the bag:** every Add goes through the bag engine.
5. **Text never overflows.** The design must look exactly like the mockup on every phone size.
6. **The café owns every account.** Apple, Google, Toast, Stripe, Twilio and the domain are all in the café's name, never a developer's personal account.
