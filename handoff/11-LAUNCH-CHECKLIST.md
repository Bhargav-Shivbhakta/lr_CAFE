# 11. Launch checklist

Tick every box. Don't launch with an empty box.

## Accounts and keys
- [ ] Apple Developer (Organization) active, café owns it, developer invited
- [ ] Google Play Console (Organization) active, café owns it, developer invited
- [ ] Toast partner access approved; sandbox tested; production approved by Toast
- [ ] "Living Room App" payment type created in Toast for each café
- [ ] Toast Loyalty (Toast's own program) turned **off**; any existing balances imported
- [ ] Stripe live, Apple Pay merchant ID connected, Google Pay on
- [ ] Twilio business texting registration approved
- [ ] All keys in the server's environment and in the café password manager; **none** in the app or GitHub

## The app
- [ ] Every line of FEATURES.md works on a real iPhone and a real Android phone
- [ ] The phone list in 08-DEVICES.md tested, largest text size included
- [ ] `npm run check` passes
- [ ] A real order at each café: arrives at the kitchen, the pill and order page update, points added, receipt in history
- [ ] Refund test: points come back off, receipt shows the refund
- [ ] Reward used in the app and at the register: same balance in both
- [ ] Delete account test: the person is gone from the database
- [ ] Review account (test phone + fixed code) works

## Legal
- [ ] Privacy Policy + Notice of Financial Incentive live at `/privacy`
- [ ] Terms + Rewards terms live at `/terms`
- [ ] `/delete-account` page works
- [x] Gift card cash-out note added (in the app)
- [ ] Register can pay out gift card balances under $15
- [ ] Lawyer signed off on the policies and text-message wording

## Stores
- [ ] App Store: screenshots, description, privacy label, review notes → submitted → approved
- [ ] Google Play: listing, Data safety, data deletion link, content rating → submitted → approved
- [ ] Staff trained: app orders on the kitchen screen, member code at the register, how to answer "Get help"

## Day one
- [ ] Release on both stores
- [ ] Watch errors and the first orders closely for 48 hours
- [ ] QR code posters in each café: "Order ahead and earn House Key Rewards"
