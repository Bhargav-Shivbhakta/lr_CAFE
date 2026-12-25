# 4. Connect Toast (developer)

Toast is the café's register and kitchen system. Our **server** (never the phone app) talks to Toast in two directions:

- **We call Toast:** sign in, read the menu, get exact prices, send orders, check order status.
- **Toast calls us:** at the register, when a cashier looks up a member or uses a reward (the loyalty integration).

## A. Sign in to Toast

- Toast uses OAuth 2 client credentials. Send `TOAST_CLIENT_ID` and `TOAST_CLIENT_SECRET` to the authentication login endpoint; you get back a token.
- Always send `userAccessType: "TOAST_MACHINE_CLIENT"`.
- On every request, send `Authorization: Bearer <token>` and `Toast-Restaurant-External-ID: <that café's GUID>`.
- Cache the token until it expires, then sign in again. Don't sign in on every request.

## B. Menu → the app

1. Read each café's menu from Toast's menus API on a schedule (every few minutes), plus on Toast's menu-changed webhook if available.
2. Map Toast items to our menu ids. Keep the mapping in the server database: our `id` ↔ Toast item GUID, and our option names ↔ Toast modifier GUIDs.
3. Send the app our clean menu (same shape as `data/menu.json`).
4. Sold-out items come from Toast's stock / out-of-stock status. Toast's orders API does not check availability, time or inventory, so **we** must stop people ordering unavailable items. Our availability engine already does this; feed it Toast's stock.

## C. Placing an order (the exact order of steps)

1. The app sends the bag to **our server** (item ids, choices, how and when, table or address, reward, promo, tip).
2. Our server runs `Checkout.check` (blocks bad orders), then turns the bag into a Toast order.
3. **Ask Toast for the exact price:** POST the order to Toast's `/prices` endpoint. Toast says this is the only reliable and supported way to work out the payment amount. Show that total in the app before paying.
4. **Charge the card with Stripe** for exactly Toast's total (plus tip).
5. **Send the order to Toast:** POST to `/orders` with:
   - a payment of type `OTHER`, using `TOAST_APP_PAYMENT_TYPE_GUID`
   - the amount and tip
   - dining option (takeout, dine in or delivery), pickup time, guest name and phone, table, notes, delivery address
6. If the café's kitchen screen is set to auto-fire, the order goes straight to the kitchen.
7. **If step 5 fails after the card was charged,** refund the Stripe charge automatically and tell the customer.
8. Save the order in our database (for Order history and receipts) and add the points (05-REWARDS-SERVER.md).

⚠ If the amount we send doesn't match Toast's `/prices` result, staff have to fix the payment by hand. Always use Toast's number.

## D. Order status (the live order page and the pill)

- Check the order's status in Toast every 15–30 seconds while it's in progress (or use Toast webhooks if your partner access includes them).
- Map Toast's status to our three steps: **Received → Making it → Ready**, then **Picked up**.
- Confirm with Toast which signal means "ready" and which means "picked up". That's what clears the pill.

## E. Rewards at the register (Toast calls our server)

The café turns **off** Toast's own "Toast Loyalty" if they use it. Two programs would double-count points, and a custom app can't read Toast Loyalty's balances.

We build the endpoint Toast's loyalty integration calls. It handles these transaction types:

| Toast asks | What our server does |
| --- | --- |
| Search (phone number typed at the register) | Find the member, return name |
| Inquire | Return points balance and the rewards they can use now |
| Redeem | Check they have the points, take the points off, return the discount |
| Accrue (after the check is paid) | Add points for the food on the check, with tier multiplier and double points |
| Reverse / void / refund | Undo what that check did (points back or off) |

- Record Toast's check ID with every change, so a repeated request never adds points twice.
- **Nightly check:** compare the day's Toast orders with what we recorded; add anything missed (for example if the internet was down).
- DoorDash, Uber Eats and Grubhub orders earn nothing (they don't come through this path).

## F. Before going live with Toast

- Do everything against Toast's **sandbox** first (`APP_ENV=test`).
- Place test orders at each café's sandbox and watch them reach the kitchen screen.
- Test: a refund, a sold-out item, a scheduled order, a reward used at the register, and a reward used in the app.
- Ask Toast to review and approve the integration before switching to the production host.
