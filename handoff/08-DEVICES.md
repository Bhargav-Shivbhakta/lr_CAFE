# 8. Phones the app must work on

## Minimum versions

Expo publishes the lowest iPhone and Android versions each SDK supports. For current SDKs (56 and 57):

| | Minimum | Builds with |
| --- | --- | --- |
| **iPhone** | iOS **16.4** or newer | Xcode 26.4+ (EAS does this) |
| **Android** | Android **7** or newer | target and compile SDK **36** |

Use the newest stable Expo SDK when the build starts. Check the table in Expo's docs ("Support for Android and iOS versions") and update this file if the minimums changed.

## Test on these before every release

| Type | Phones |
| --- | --- |
| Small iPhone | iPhone SE (3rd gen): 4.7" screen, home button, no notch |
| Standard iPhone | iPhone 15 / 16 / 17: Dynamic Island |
| Big iPhone | iPhone Pro Max |
| Oldest supported iPhone | Any iPhone on iOS 16.4 |
| Small / cheap Android | A budget Samsung Galaxy A-series or Motorola Moto G |
| Standard Android | Google Pixel (newest Android) |
| Big Android | Samsung Galaxy S Ultra |
| Oldest supported Android | Any phone on Android 7–9 (performance check) |
| Tablets | iPad and Android tablet: the app must **open and work** (phone layout centered is fine) |

## Must work on every one of them

- [ ] Text never cut off, including at the **largest text size** (iOS Dynamic Type, Android font size and display size).
- [ ] Notch, Dynamic Island, Android camera hole, home indicator and Android gesture bar never cover a button (safe areas).
- [ ] Dark mode on the phone: the app stays in its light café colors and all text stays readable (we fixed exactly this bug in the mockup).
- [ ] Reduce Motion / Remove animations: the opening, holiday animations and bean game don't move.
- [ ] VoiceOver (iPhone) and TalkBack (Android) read every button by name.
- [ ] Back gesture: iPhone swipe from the left edge, Android back. Sheets close first, then screens.
- [ ] Bad internet and airplane mode: the bean game shows, nothing crashes, the bag is never lost.
- [ ] Phone set to another time zone: café hours still in San Diego time.
- [ ] Location denied: the app still works (no distances, "Locate me" button).
- [ ] Notifications denied: orders still work; the order page still updates.
- [ ] Apple Pay on iPhone, Google Pay on Android, card on both.
- [ ] Rotation: lock the app to portrait on phones.

## Automated

`npm run check` + `node tools/qa/ui-check.mjs` + `node tools/qa/feature-check.mjs` cover the design rules in the mockup. In the real app, add the same checks with Maestro or Detox, running on an iPhone SE simulator and a small Android emulator.
