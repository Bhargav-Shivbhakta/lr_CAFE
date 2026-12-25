# 1. Accounts to open (the café owner does this)

Open every account **in the café's business name**, with a café email address (for example `app@livingroomcafe.com`, not a personal Gmail). Then invite the developer as a team member. If the developer leaves, the café keeps everything.

| # | Account | Why | Cost | Where |
| --- | --- | --- | --- | --- |
| 1 | **Apple Developer Program**, as an *Organization* | Needed to put the app on the App Store | 99 USD per year | developer.apple.com/programs/enroll |
| 2 | **Google Play Console**, as an *Organization* | Needed to put the app on Google Play | 25 USD once | play.google.com/console/signup |
| 3 | **D-U-N-S number** (free) | Apple and Google need it for an Organization account | Free | Apple's enrollment page links to the lookup |
| 4 | **Toast integration partner access** | So the app can read the menu and send orders and rewards to the café's Toast | Ask Toast | Through the café's Toast contact or the Toast developer portal |
| 5 | **Stripe** | Takes card and Apple Pay / Google Pay payments | Per payment, see stripe.com/pricing | stripe.com |
| 6 | **Twilio** (Verify + Messaging) | Sends the 6-digit sign-in code and "your order is ready" texts | Per text, see twilio.com/pricing | twilio.com |
| 7 | **Expo (EAS)** | Builds the iPhone and Android app files and uploads them to the stores | Free plan works to start | expo.dev |
| 8 | **Server hosting** (for example Render, Railway, Fly.io or AWS) + a **Postgres database** | Runs our server and keeps points, accounts and orders | Small monthly fee | Developer's choice |
| 9 | **A domain and simple website** | Privacy policy, terms, and the "delete my account" page that Google requires | Small yearly fee | Any domain seller |

## Why "Organization" and not "Individual"

- **Apple:** the App Store shows the café's name as the seller, not a person's name.
- **Google:** new personal accounts must first run a closed test with at least 12 testers who have been opted in for at least the last 14 days continuously. Organization accounts are exempt. That avoids weeks of delay.

## Do these early

Apple and Google check identity and can take days or weeks. Start them the same day the build starts.
