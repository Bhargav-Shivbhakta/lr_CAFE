# 9. Laws and store rules

> ⚠ **This is a checklist, not legal advice.** Have a California lawyer review the Privacy Policy, Terms, Rewards terms and the text-message wording before launch. It's a few hours of their time and it protects the café.

## A. App Store (Apple) rules that apply to us

| Rule | What it means for us | Status |
| --- | --- | --- |
| **Account deletion in the app** (guideline 5.1.1(v)) | Apps that let people make an account must let them start deleting it **inside the app**, whatever country they're in. | ✓ Account → Delete my account. The server must really delete the data (05). |
| **Goods used outside the app** (3.1.3(e)) | Physical goods used outside the app must be paid with methods *other than* in-app purchase, such as Apple Pay or card entry. | ✓ Stripe + Apple Pay. Never use in-app purchase for food. |
| **Privacy "nutrition label"** | Declare everything we collect. | Fill in at submission (06 §D). |
| **Sign in with Apple** | As far as we understand guideline 4.8, it's needed only if the app offers sign-in with Google, Facebook and the like. We sign in with phone number only, so it's not needed. | Re-check if social sign-in is ever added. |
| ⚠ **Sign-in before browsing** | Apple asks that apps without significant account-based features let people use them without logging in. Ordering, points and history are account features, but a reviewer may still object to signing in just to *see the menu*. | **Risk.** Have the guest-browse fallback ready: menu open to everyone, sign-in at checkout. |
| Permissions | Explain *why* before asking; ask only when needed. | ✓ Location explainer first, "while using" only. Notifications only after the first order. |

## B. Google Play rules

| Rule | Status |
| --- | --- |
| **Account deletion inside the app _and_ a web link** where people can ask for deletion without reinstalling. The link goes in the Data safety form. | ✓ in the app. **To do:** café website page `/delete-account`. |
| **Data safety** form: every data type we collect and why | To do at submission (07 §C). |
| **Target Android 16 (API 36)** for new apps and updates from Aug 31, 2026 | ✓ with a current Expo SDK. |

## C. California and U.S. laws

### 1. Privacy: CCPA/CPRA and CalOPPA

- **Privacy Policy** on the café website and linked inside the app (Account → Privacy). It must say:
  - what we collect: phone, name, email, birthday, location, orders, addresses
  - why we collect it
  - who we share it with: Toast, Stripe, Twilio, hosting
  - that we don't sell it
  - how to delete it or get a copy
- **Rewards program = "financial incentive."** California's privacy law says businesses that give discounts or free items in exchange for personal information must give a **Notice of Financial Incentive** *before* someone opts in. The Attorney General has sent compliance sweeps at loyalty programs. The notice can be a section of the privacy policy, linked at sign-up.
  - ✓ The sign-up screen now says "I agree to the Terms, Privacy Policy and House Key Rewards terms (including the Notice of Financial Incentive)".
  - **To do:** write the notice with the lawyer: what the program is, its terms, how to join and leave, and how the value relates to the data.
- The CCPA applies above certain business-size thresholds; the lawyer will confirm if it applies to the café. **Do it anyway.** It costs almost nothing, and Apple and Google ask for the same things.
- **Precise location** is sensitive information: use it only to find the nearest café and show distance; never store a location history. ✓ That's what the design does.

### 2. Text messages: TCPA

- **Order-ready texts** (transactional): OK when the customer asks for them ("Text me when my order is ready"). ✓ Separate tick.
- **Marketing texts** (offers, double points days, news) need **prior express written consent**: their own tick box, **never pre-ticked**. ✓ Fixed today: "Send me offers and news" is off by default, and Account no longer turns it on by mistake.
- Every marketing text says **Living Room Coffeehouse** and "Reply STOP to opt out".
- Honor STOP, QUIT, END, REVOKE, OPT OUT, CANCEL, UNSUBSCRIBE, and any other reasonable way of saying stop. Send at most one non-marketing confirmation.
- Opting out of one kind of automated message stops all automated texts from the café.
- **Only send between 8 a.m. and 9 p.m.** in the customer's time zone.
- Keep proof of consent: who, when, exact wording (`consents` table, 05).
- Twilio also needs the café registered for business texting (A2P 10DLC or toll-free verification). Do it early; it takes days.

### 3. Email: CAN-SPAM

Marketing emails need the café's postal address and a working unsubscribe. Receipts are fine without one.

### 4. Fees and prices: SB 478 and SB 1524

- California's junk-fee law exempts **restaurants'** mandatory fees as long as each fee is clearly and conspicuously shown wherever prices are shown. Third-party delivery platforms don't get the exemption.
- ✓ The **$4.99 delivery fee** shows on the café screen and on checkout before paying.
- **Rule:** if the café ever adds a service charge, it must show on the menu and checkout with what it's for.

### 5. Gift cards: Civil Code §1749.5

- Gift cards **can't expire** and can't have dormancy fees.
- **From April 1, 2026**, gift card balances **under $15** must be paid out in cash when the customer asks. This covers physical and electronic cards.
- ✓ The gift card row says "never expires · under $15 can be cashed out at the counter". **To do:** set the register up to do it.

### 6. Rewards points

- Terms must say:
  - points have no cash value
  - points can't be transferred
  - how the program can change (with notice)
  - that DoorDash, Uber Eats and Grubhub orders don't earn points (✓ already on the Rewards tab)
- Brass Key and up: "points never expire". Copper Key points can expire only if the terms say so clearly. **Café to decide.**

### 7. Tips

California tips belong to the staff. Every tip entered in the app must go to employees. Make sure Toast's tip setup and the café's payroll treat app tips the same as card tips at the register.

### 8. Payments and cards: PCI

Card numbers are typed only into Stripe's own secure form; they never touch our app or server. That keeps the café in the simplest PCI category. Never log or store card data.

### 9. Accessibility: ADA

Apps are a common target of accessibility lawsuits. We follow WCAG 2.1 AA in the design:
- text contrast
- 44-point touch targets
- screen reader labels
- text scaling to 200%
- Reduce Motion

Keep it that way (08).

### 10. Kids: COPPA

The app is not made for children under 13. The terms say users must be 13+. We don't ask for a birth *year*. Don't add anything aimed at kids.

### 11. Food

- **Allergy note:** ✓ Account → Questions: "For a serious allergy, call the café before you order".
- **Alcohol:** if the café ever sells alcohol in the app, stop and get legal advice first (age checks and delivery rules).

## D. Documents the café needs on its website before launch

| Page | Who writes it |
| --- | --- |
| `/privacy`: Privacy Policy + Notice of Financial Incentive | Lawyer |
| `/terms`: Terms of Use + House Key Rewards terms | Lawyer |
| `/delete-account`: delete-my-account form | Developer |
| `/support`: contact (phone, email) | Café |
