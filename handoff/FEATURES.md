# Everything we decided, and where it is

Checked automatically against the live mockup by `tools/qa/feature-check.mjs` (2026-12-25).

**71 of 71 features are in the mockup.**

The mockup shows how every screen looks and behaves. In the real app, the parts marked in [START-HERE.md](START-HERE.md) (orders, payments, points, texts) connect to Toast, the payment partner and our rewards server.

## Arriving

| | Feature | Checked by |
| --- | --- | --- |
| ✓ | Opening animation on the first open of each day, built from the café logo | opening code present |
| ✓ | Our location explainer first, then the phone’s permission prompt | explainer screen present |
| ✓ | Illustrated San Diego map with café list, search, YOUR CAFÉ / CLOSEST badges | opens the map |
| ✓ | Open / closed / closing soon worked out in San Diego time | status uses America/Los_Angeles |
| ✓ | Schedule a pickup (every 15 minutes, today and tomorrow) | scheduler present |
| ✓ | Sign in with phone number + 6-digit code after choosing café and how to order | Home is gated by sign-in |
| ✓ | First time: name, optional email (confirmed by code), birthday; returning: “Welcome back, Name” | sign-in steps present |
| ✓ | Sign-in screens show only the Living Room logo, heading centered | logo on sign-in |
| ✓ | Delivery needs sign-in | delivery asks to sign in first |
| ✓ | Nearby café nudge (never switches on its own) | nudge present |

## Home

| | Feature | Checked by |
| --- | --- | --- |
| ✓ | Greeting by name that fits long and short names | greeting sizes |
| ✓ | Points and tier on Home | points line on Home |
| ✓ | Your usual with one-tap “Order again” | usual card on Home |
| ✓ | Big special cards: price on the left, Add to bag on the right; tap anywhere to open | Add to bag on cards |
| ✓ | Holidays switch on by themselves, with their own food row | holiday engine present |
| ✓ | Show-around tips for newcomers (5 at most), replay from Account | tips present |
| ✓ | Loading says “Brewing for you…”; the bean game only on slow or no internet | loader and game present |
| ✓ | Order card on Home while an order is in progress | home order card present |

## Every screen

| | Feature | Checked by |
| --- | --- | --- |
| ✓ | Logo top left on every tab, title centered | logo on all four tabs |
| ✓ | Bottom bar (Home · Order · Rewards · Account) always visible; Order lights up in checkout | tab bar present, Order lit in checkout |
| ✓ | Floating round bag button with item count | bag button present |

## Order

| | Feature | Checked by |
| --- | --- | --- |
| ✓ | Pickup / Dine in / Delivery switch that answers taps | switch present; taps tested daily |
| ✓ | Meal bar: Drinks · Breakfast · Lunch & dinner · Sweets | meal bar labels |
| ✓ | Kinds as photo tiles; filter with sort and diet inside a kind | filter sheet present |
| ✓ | Smart search (typos, “something cold”, “vegan under $12”, “we don’t have…”) | search engine + 10,250-question exam |
| ✓ | Dish page: “Make it a meal” and “Add a drink” on food, a snack with drinks | pairings for all dishes |
| ✓ | Customize with the café’s real options (milk, espresso, flavor, extras) | options present |
| ✓ | Meal hours: breakfast greyed outside its hours with “From 7 AM” | availability check present |
| ✓ | Sold out: greyed, “Sold out today”, close dishes offered | similar-dish finder present |
| ✓ | One door into the bag: every add goes through the bag engine | bag engine test |
| ✓ | Bag with − qty + on each line, Undo on remove | stepper in bag |

## Checkout

| | Feature | Checked by |
| --- | --- | --- |
| ✓ | Pickup / Dine in / Delivery switch on checkout | switch on checkout |
| ✓ | Dine in: table number required, location checked on Place order | table + location check |
| ✓ | Delivery: full address, every question answered or marked “none”, saved addresses, 3.5-mile limit | delivery engine |
| ✓ | As soon as it’s ready, or a scheduled time every 15 minutes | checkout times |
| ✓ | Bad orders blocked with a fix (sold out, after hours, closed) | checkout check |
| ✓ | “Goes great with your order” add-on row | upsell row |
| ✓ | Rewards on checkout, “N points from… Add $Y”, double points after 8 pm, tier earns faster | rewards nudge |
| ✓ | Promo code, tip with dollar amounts, tax 7.75% | checkout engine |
| ✓ | Payment options with icons (Apple Pay, card, new card, gift card) | payment icons |
| ✓ | Full-screen “You’re all set” after ordering | moment present |
| ✓ | Live order page, “I’ve picked it up”, pill hides when picked up or 30 min after ready | status page |

## Rewards

| | Feature | Checked by |
| --- | --- | --- |
| ✓ | Tier card first: Copper Key, Brass Key, Gold Key (never “level”) | tier card on Rewards |
| ✓ | Progress to the next tier; tiers count points earned in 12 months | tier progress |
| ✓ | Four rewards with “Use” that carries the reward to checkout | Use buttons |
| ✓ | Member code (barcode) to scan at the counter | member code |
| ✓ | Birthday and double-points banners when they apply | banners |
| ✓ | Your tier benefits, what the next tier unlocks, compare all three | benefit lists |
| ✓ | Activity list of points earned and used | activity |
| ✓ | How it works, including no points on DoorDash, Uber Eats, Grubhub | how it works |
| ✓ | Signed out: join card with 25 points | join card |

## Account

| | Feature | Checked by |
| --- | --- | --- |
| ✓ | You: initials in your tier’s color, name, phone, tier and points | profile card |
| ✓ | Orders: one compact group (in progress, Order history, order your last one again) | orders group |
| ✓ | Order history: search, filter (pickup, dine in, delivery, café), sort; no spending totals | history page |
| ✓ | Receipt: items, totals, payment, refund, points; Order again, Email receipt, Get help | receipt |
| ✓ | Edit name and email; phone changed with a code; birthday set once | edit sheets |
| ✓ | Saved addresses (remove with Undo, add) | addresses |
| ✓ | Payment: Apple Pay, card ending in 4242, gift card; card numbers never in the app | payment |
| ✓ | Your café and how you usually order | café rows |
| ✓ | Notifications: order updates, rewards and offers, news and events | toggles |
| ✓ | Holiday app icon and “Show me around again” | app section |
| ✓ | Help: call the café, a problem with an order, questions | help |
| ✓ | Terms, privacy, sign out, delete account (in red, says what is lost) | legal |

## Laws

| | Feature | Checked by |
| --- | --- | --- |
| ✓ | Marketing texts only with their own yes (never pre-ticked, never copied from order-ready texts) | consent defaults |
| ✓ | Rewards terms and Notice of Financial Incentive agreed at sign-up (California) | sign-up wording |
| ✓ | Delete account inside the app (Apple 5.1.1(v), Google Play) | delete account |
| ✓ | Gift card: never expires; under $15 cashed out (Civil Code §1749.5) | gift card note |
| ✓ | Delivery fee shown before paying (SB 478 / SB 1524) | fee on café screen and checkout |

## Quality

| | Feature | Checked by |
| --- | --- | --- |
| ✓ | No text ever cut off or overflowing; readable in dark mode | daily screen check (ui-check.mjs) |
| ✓ | Engines tested: bag, checkout, delivery, rewards, search (10,250 questions) | tests in engine/ and tools/qa/ |
| ✓ | Everything checked every day | GitHub daily workflow |
