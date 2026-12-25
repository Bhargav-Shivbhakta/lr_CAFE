# 5. Our server: accounts, points, orders (developer)

**Suggested stack:** Node.js + TypeScript, Postgres, hosted on Render, Railway, Fly.io or AWS. It reuses `engine/checkout-engine.js` and `engine/rewards-engine.js` unchanged, so the server and the app always agree.

## What it stores (database tables)

| Table | Holds |
| --- | --- |
| `members` | id, phone (unique, how people sign in), first and last name, email + confirmed?, birthday (MM-DD, set once), home café, created date |
| `points_ledger` | **Every** points change as its own row: member, +/− points, reason (order, reward used, welcome bonus, birthday, refund, manual fix), Toast check id, time. **Never edit or delete rows**; add a correcting row instead. The balance is the sum. |
| `orders` | Our copy of each order for history and receipts: items with choices, totals, how and when, café, payment label (e.g. "Visa ending in 4242", never the number), status, Toast order GUID, refund |
| `addresses` | Saved delivery addresses per member |
| `consents` | What each person agreed to and when: order texts, marketing texts, emails, rewards terms (needed for the law; see 09) |
| `devices` | Push notification tokens |
| `menu_map` | Our item and option ids ↔ Toast GUIDs |

**Tier** is never stored as truth. It's worked out by `Rewards.tier(points earned in the last 12 months)`, from the ledger.

## Endpoints the phone app calls

| Endpoint | Does |
| --- | --- |
| `POST /auth/code` | Text a 6-digit code (Twilio Verify) |
| `POST /auth/verify` | Check the code → sign-in token (kept in the phone's secure storage) |
| `GET /me` · `PATCH /me` | Profile; phone change needs a new code; birthday only if empty |
| `DELETE /me` | **Delete account** and its data. Apple and Google both require this. Keep only what the law requires, e.g. tax records of orders, with no name attached |
| `GET /menu?cafe=` | Menu, prices, options, sold-out, meal hours (from Toast, mapped to our ids) |
| `POST /quote` | Exact total from Toast `/prices` + our rewards and promos |
| `POST /orders` | Charge with Stripe, send to Toast, save, add points (04-TOAST.md §C) |
| `GET /orders` · `GET /orders/:id` | Order history (search, filter, sort) and the receipt |
| `POST /orders/:id/help` | "Get help" report → emailed/texted to the café |
| `POST /orders/:id/receipt` | Email the receipt |
| `GET /rewards` | Balance, tier, next reward, activity, member code |
| `GET/POST/DELETE /addresses` | Saved addresses |
| `PATCH /prefs` | Notification switches (writes to `consents`) |

## Endpoint Toast calls

`POST /toast/loyalty`: search, inquire, redeem, accrue and reverse. Details in 04-TOAST.md §E. Check the shared secret on every call.

## Rules the server enforces

- Points = food after discounts × `pointsPerDollar` × tier speed (1, 1.2, 1.5) × double points (after 8 pm). Rounded down. All from `rewards-engine.js` and `checkout-engine.js`.
- A reward uses all its points; one reward per order; never below $0.
- Welcome bonus 25 points, once per phone number.
- Birthday reward once a year, only if the birthday was set before the birthday week.
- Same Toast check id → points added only once.
- All money math in cents (integers) on the server.

## Security basics

- HTTPS only. Sign-in tokens expire; refresh them.
- Rate-limit `/auth/code` (stop text-code spam).
- Never log card numbers, codes or full tokens.
- Back up the database every day.
