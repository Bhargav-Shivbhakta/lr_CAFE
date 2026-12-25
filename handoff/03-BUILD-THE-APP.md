# 3. Build the phone app (developer)

**One codebase for iPhone and Android:** React Native with **Expo**, in **TypeScript**. This was decided in `design-system/RULES.md` §19.

## The folders (keep this shape so it stays easy to grow)

```
app/                         ← the phone app (Expo)
  app/                       ← screens, one file per screen (expo-router)
    (tabs)/home.tsx
    (tabs)/order.tsx
    (tabs)/rewards.tsx
    (tabs)/account.tsx
    cafe/[id].tsx            ← café detail + schedule
    dish/[id].tsx            ← dish page + customize
    checkout.tsx
    order/[id].tsx           ← live order status
    history/index.tsx        ← order history
    history/[id].tsx         ← receipt
    sign-in.tsx
    delivery.tsx
  src/
    engines/                 ← COPY from ../engine/*.js unchanged (bag, checkout, delivery, rewards, search, options)
    api/                     ← the ONLY code that talks to our server (fetch + types)
    state/                   ← bag, user, current order (small store, e.g. Zustand)
    ui/                      ← buttons, cards, sheets, tab bar, icons — built from design-system tokens
    theme/                   ← tokens.ts (generated from design-system/tokens/tokens.json), holidays
server/                      ← our server (see 05-REWARDS-SERVER.md)
engine/                      ← shared engines + their tests (the source of truth)
design-system/               ← tokens, rules, icons, the cup mascot
```

## The three rules of the code

1. **Engines decide.** All math and every "can this happen?" lives in `engine/`. Screens never calculate prices, points, hours or availability.
2. **Screens only show.** A screen reads state, calls an engine, draws the result.
3. **`src/api/` is the only door to the outside.** Screens never call `fetch` directly, and the app never calls Toast, Stripe or Twilio directly. Everything goes through our server.

## Step by step

1. **Install the tools:** Node.js 22 or newer, then `npm i -g eas-cli`.
2. **Create the app:** `npx create-expo-app app --template` (pick the TypeScript + Expo Router template).
3. **Copy the engines:** copy `engine/*.js` into `app/src/engines/` and keep running the tests in `engine/`. If an engine changes, change it in `engine/` first and copy it again.
4. **Generate the tokens:** `npm run tokens`, then copy `design-system/tokens/tokens.ts` into `app/src/theme/`.
5. **Build each screen to match the mockup exactly.** Open the mockup next to your simulator. Compare spacing, sizes, words, colors and motion. The words in the mockup are final; copy them exactly.
6. **Libraries we expect:**
   - `expo-router` (screens and back gestures)
   - `react-native-svg` (map, icons, cup)
   - `react-native-reanimated` (motion)
   - `@gorhom/bottom-sheet` (sheets that follow the finger)
   - `@stripe/stripe-react-native` (payment sheet, Apple Pay, Google Pay)
   - `expo-location` (asked only "while using the app")
   - `expo-notifications` (asked only after the first order)
   - `expo-haptics`
   - `expo-secure-store` (sign-in token)
   - `expo-image` (photos)
7. **Connect to the server** through `src/api/` (endpoints listed in 05-REWARDS-SERVER.md).
8. **Test on real phones** during the build with Expo, then TestFlight (iPhone) and Google Play internal testing.

## Matching the mockup: things people often miss

- The bottom tab bar never disappears, except during full-screen moments ("You're all set", holiday celebrations, the opening).
- Logo at the top left of every tab (54 × 51), title centered.
- Every sheet closes four ways: ✕, tap outside, swipe down, phone back gesture.
- The Pickup / Dine in / Delivery switch works by **tap and by drag**.
- "Tier", never "level". Order history never shows a spending total.
- Dynamic Type / Android font scaling up to 200% with no text cut off.
- Reduce Motion turns animations off.

## Done means

- Every line in [FEATURES.md](FEATURES.md) works on a real iPhone and a real Android phone.
- `npm run check` passes.
- No text is cut off at the largest text size, on a small phone (iPhone SE) and on a big one (Pro Max / large Android).
