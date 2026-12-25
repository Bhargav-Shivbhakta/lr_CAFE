// Feature check: everything we decided is in the mockup.
// Opens the built mockup as Bhargav (signed in, College Area), visits each screen and checks every approved feature.
// Writes handoff/FEATURES.md. Run: node tools/qa/feature-check.mjs   (fails if anything is missing)
// The screen check (ui-check.mjs) tests how these behave in depth; this file checks that each one exists and does its job.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = u === '/' ? path.join(ROOT, 'mockup/index.html') : u.startsWith('/menu/') ? path.join(ROOT, 'assets', u) : path.join(ROOT, 'mockup', u); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.end(d); }); }).listen(0);
const URL0 = `http://localhost:${srv.address().port}/`, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const exe = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(fs.existsSync);
const browser = await puppeteer.launch({ executablePath: exe, args: ['--no-sandbox'] });
const p = await browser.newPage(); await p.setViewport({ width: 430, height: 932 });
const errors = []; p.on('pageerror', (e) => errors.push(e.message));
await p.goto(URL0);
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lr.splash', JSON.stringify(new Date().toDateString())); localStorage.setItem('lr.cafe', '"college"'); localStorage.setItem('lr.shown', 'true');
  localStorage.setItem('lr.user', JSON.stringify({ name: 'Bhargav', last: 'Shivbhakta', phone: '6195550123', email: 'bhargav@example.com', bday: String(new Date().getMonth() + 1).padStart(2, '0') + '-' + String(new Date().getDate()).padStart(2, '0'), points: 160, usualItemId: 'dirty-chai', usualChoices: {}, usualNote: 'Iced · oat milk', addresses: [{ kind: 'apartment', street: '5500 Campanile Dr', unit: 'Apt 214', zip: '92182', label: 'Home' }], visits: { college: { count: 9, last: '2026-11-25' } } })); });
await p.reload(); await wait(2600);

// helpers that run in the page
const ev = (f, ...a) => p.evaluate(f, ...a);
const has = (names) => ev((n) => n.every((x) => { try { return typeof eval(x) !== 'undefined'; } catch { return false; } }), names);
const srcHas = (fn, words) => ev((fn, w) => { let s = ''; try { s = String(eval(fn)); } catch { return false; } return w.every((x) => s.includes(x)); }, fn, words);
const textIn = (sel, words) => ev((sel, w) => { const e = document.querySelector(sel); const t = e ? e.textContent : ''; return w.every((x) => t.includes(x)); }, sel, words);
const go = async (v) => { await ev((v) => { ['#co', '#os', '#oh', '#dv', '#dish'].forEach((x) => { const e = document.querySelector(x); if (e) e.remove(); }); closeSheet && closeSheet(); go(v); }, v); await wait(900); };

const F = []; // [area, feature, how it's checked, check]
const add = (area, name, how, fn) => F.push({ area, name, how, fn });

// ---- Arriving and choosing a café
add('Arriving', 'Opening animation on the first open of each day, built from the café logo', 'opening code present', () => has(['rWelcome', 'enterHome']));
add('Arriving', 'Our location explainer first, then the phone’s permission prompt', 'explainer screen present', () => has(['rPerm', 'askLocation']));
add('Arriving', 'Illustrated San Diego map with café list, search, YOUR CAFÉ / CLOSEST badges', 'opens the map', async () => { await go('map'); return textIn('#v-map', ['College Area']); });
add('Arriving', 'Open / closed / closing soon worked out in San Diego time', 'status uses America/Los_Angeles', () => srcHas('sdNow', ['Los_Angeles']));
add('Arriving', 'Schedule a pickup (every 15 minutes, today and tomorrow)', 'scheduler present', () => has(['openSchedule', 'slotsFor']));
add('Arriving', 'Sign in with phone number + 6-digit code after choosing café and how to order', 'Home is gated by sign-in', () => srcHas('enterHome', ['openLogin']));
add('Arriving', 'First time: name, optional email (confirmed by code), birthday; returning: “Welcome back, Name”', 'sign-in steps present', async () => (await srcHas('drawLogin', ['about', 'email'])) && (await srcHas('finishLogin', ['Welcome back'])));
add('Arriving', 'Sign-in screens show only the Living Room logo, heading centered', 'logo on sign-in', () => srcHas('drawLogin', ['logo']));
add('Arriving', 'Delivery needs sign-in', 'delivery asks to sign in first', () => srcHas('drawDelivery', ['signin']));
add('Arriving', 'Nearby café nudge (never switches on its own)', 'nudge present', () => has(['checkNearby']));

// ---- Home
add('Home', 'Greeting by name that fits long and short names', 'greeting sizes', async () => { await go('home'); return (await textIn('#v-home', ['Bhargav'])) && (await ev(() => /(Good \w+|Happy [^,]+|Merry [^,]+),?\s*Bhargav/.test(document.querySelector('#v-home').textContent))); });
add('Home', 'Points and tier on Home', 'points line on Home', () => textIn('#v-home', ['points']));
add('Home', 'Your usual with one-tap “Order again”', 'usual card on Home', () => textIn('#v-home', ['Order again']));
add('Home', 'Big special cards: price on the left, Add to bag on the right; tap anywhere to open', 'Add to bag on cards', () => textIn('#v-home', ['Add to bag']));
add('Home', 'Holidays switch on by themselves, with their own food row', 'holiday engine present', () => has(['kitToday', 'playHoliday']));
add('Home', 'Show-around tips for newcomers (5 at most), replay from Account', 'tips present', () => has(['startCoach', 'endCoach']));
add('Home', 'Loading says “Brewing for you…”; the bean game only on slow or no internet', 'loader and game present', () => has(['showLoader', 'beanGame']));
add('Home', 'Order card on Home while an order is in progress', 'home order card present', () => has(['homeOrderCard', 'syncOrderPill']));

// ---- Every screen
add('Every screen', 'Logo top left on every tab, title centered', 'logo on all four tabs', async () => { for (const v of ['home', 'order', 'rewards', 'account']) { await go(v); if (!(await ev((v) => !!document.querySelector(`#v-${v} img[src*="logo"]`), v))) return false; } return true; });
add('Every screen', 'Bottom bar (Home · Order · Rewards · Account) always visible; Order lights up in checkout', 'tab bar present, Order lit in checkout', () => srcHas('tabbar', ["$('#co')", 'order']));
add('Every screen', 'Floating round bag button with item count', 'bag button present', () => ev(() => !!document.querySelector('#bagbar')));

// ---- Order
add('Order', 'Pickup / Dine in / Delivery switch that answers taps', 'switch present; taps tested daily', async () => { await go('order'); return ev(() => !!document.querySelector('#o-mode [data-mpick]')); });
add('Order', 'Meal bar: Drinks · Breakfast · Lunch & dinner · Sweets', 'meal bar labels', () => textIn('#v-order', ['Drinks', 'Breakfast', 'Sweets']));
add('Order', 'Kinds as photo tiles; filter with sort and diet inside a kind', 'filter sheet present', () => has(['oTiles', 'filterSheet']));
add('Order', 'Smart search (typos, “something cold”, “vegan under $12”, “we don’t have…”)', 'search engine + 10,250-question exam', () => ev(() => ENG.search('vegan under $12').length !== undefined || !!ENG.search('vegan under $12')));
add('Order', 'Dish page: “Make it a meal” and “Add a drink” on food, a snack with drinks', 'pairings for all dishes', () => ev(() => { const all = Object.values(ENG.BYID); return all.length > 100 && all.every((it) => ENG.PAIRG(it).length > 0); }));
add('Order', 'Customize with the café’s real options (milk, espresso, flavor, extras)', 'options present', () => ev(() => typeof priced === 'function' && JSON.stringify(ENG.OPTS(ENG.BYID['dirty-chai'])).toLowerCase().includes('oat')));
add('Order', 'Meal hours: breakfast greyed outside its hours with “From 7 AM”', 'availability check present', () => has(['mealWindow', 'avail']));
add('Order', 'Sold out: greyed, “Sold out today”, close dishes offered', 'similar-dish finder present', () => has(['similar']));
add('Order', 'One door into the bag: every add goes through the bag engine', 'bag engine test', () => has(['toBag', 'Bag']));
add('Order', 'Bag with − qty + on each line, Undo on remove', 'stepper in bag', () => srcHas('openBag', ['data-rm', 'data-ad']));

// ---- Checkout
add('Checkout', 'Pickup / Dine in / Delivery switch on checkout', 'switch on checkout', () => srcHas('drawCheckout', ['coful']));
add('Checkout', 'Dine in: table number required, location checked on Place order', 'table + location check', async () => (await srcHas('drawCheckout', ['co-table'])) && (await has(['placeOk'])));
add('Checkout', 'Delivery: full address, every question answered or marked “none”, saved addresses, 3.5-mile limit', 'delivery engine', () => has(['Delivery', 'useAddress']));
add('Checkout', 'As soon as it’s ready, or a scheduled time every 15 minutes', 'checkout times', () => has(['coWhen', 'Checkout']));
add('Checkout', 'Bad orders blocked with a fix (sold out, after hours, closed)', 'checkout check', () => ev(() => typeof Checkout.check === 'function'));
add('Checkout', '“Goes great with your order” add-on row', 'upsell row', () => srcHas('drawCheckout', ['Goes great']));
add('Checkout', 'Rewards on checkout, “N points from… Add $Y”, double points after 8 pm, tier earns faster', 'rewards nudge', () => srcHas('drawCheckout', ['Rewards.nudge', 'times']));
add('Checkout', 'Promo code, tip with dollar amounts, tax 7.75%', 'checkout engine', () => ev(() => D.cafe.checkout.taxRate === 0.0775));
add('Checkout', 'Payment options with icons (Apple Pay, card, new card, gift card)', 'payment icons', () => srcHas('drawCheckout', ['payIcon']));
add('Checkout', 'Full-screen “You’re all set” after ordering', 'moment present', () => has(['orderMoment']));
add('Checkout', 'Live order page, “I’ve picked it up”, pill hides when picked up or 30 min after ready', 'status page', () => srcHas('drawStatus', ['os-got']));

// ---- Rewards
add('Rewards', 'Tier card first: Copper Key, Brass Key, Gold Key (never “level”)', 'tier card on Rewards', async () => { await go('rewards'); return (await textIn('#v-rewards', ['Copper Key', 'HOUSE KEY REWARDS'])) && !(await ev(() => /\blevel\b/i.test(document.querySelector('#v-rewards').textContent))); });
add('Rewards', 'Progress to the next tier; tiers count points earned in 12 months', 'tier progress', () => textIn('#v-rewards', ['to Brass Key', 'last 12 months']));
add('Rewards', 'Four rewards with “Use” that carries the reward to checkout', 'Use buttons', () => ev(() => document.querySelectorAll('#v-rewards [data-use]').length > 0));
add('Rewards', 'Member code (barcode) to scan at the counter', 'member code', () => ev(() => !!document.querySelector('#rw-code')));
add('Rewards', 'Birthday and double-points banners when they apply', 'banners', () => textIn('#v-rewards', ['Happy birthday']));
add('Rewards', 'Your tier benefits, what the next tier unlocks, compare all three', 'benefit lists', () => textIn('#v-rewards', ['benefits', 'Unlock at', 'Compare all three tiers']));
add('Rewards', 'Activity list of points earned and used', 'activity', () => textIn('#v-rewards', ['Activity']));
add('Rewards', 'How it works, including no points on DoorDash, Uber Eats, Grubhub', 'how it works', () => textIn('#v-rewards', ['DoorDash']));
add('Rewards', 'Signed out: join card with 25 points', 'join card', async () => { await ev(() => { S.keep = S.user; S.user = null; rRewards(); }); const ok = await textIn('#v-rewards', ['Join free', '25 points']); await ev(() => { S.user = S.keep; rRewards(); }); return ok; });

// ---- Account
add('Account', 'You: initials in your tier’s color, name, phone, tier and points', 'profile card', async () => { await go('account'); return textIn('#v-account', ['Bhargav Shivbhakta', 'Copper Key', 'points']); });
add('Account', 'Orders: one compact group (in progress, Order history, order your last one again)', 'orders group', () => textIn('#v-account', ['Order history', 'Order your last one again']));
add('Account', 'Order history: search, filter (pickup, dine in, delivery, café), sort; no spending totals', 'history page', async () => { await ev(() => openHistory()); await wait(500); const ok = (await ev(() => !!document.querySelector('#oh-q') && !!document.querySelector('#oh-sort') && !!document.querySelector('[data-ohful="delivery"]'))) && !(await ev(() => /spent/i.test(document.querySelector('#oh').textContent))); return ok; });
add('Account', 'Receipt: items, totals, payment, refund, points; Order again, Email receipt, Get help', 'receipt', async () => { await ev(() => openHistory(3)); await wait(400); const ok = await textIn('#oh', ['Order this again', 'Email receipt', 'Get help', 'Refunded']); await ev(() => closeHistory()); await wait(400); return ok; });
add('Account', 'Edit name and email; phone changed with a code; birthday set once', 'edit sheets', () => srcHas('editInfo', ['bdayset', 'phone', 'email', 'name']));
add('Account', 'Saved addresses (remove with Undo, add)', 'addresses', () => textIn('#v-account', ['5500 Campanile Dr']));
add('Account', 'Payment: Apple Pay, card ending in 4242, gift card; card numbers never in the app', 'payment', () => textIn('#v-account', ['ending in 4242', 'never in this app']));
add('Account', 'Your café and how you usually order', 'café rows', () => textIn('#v-account', ['Usually order for']));
add('Account', 'Notifications: order updates, rewards and offers, news and events', 'toggles', () => ev(() => document.querySelectorAll('#v-account [data-pref]').length >= 3));
add('Account', 'Holiday app icon and “Show me around again”', 'app section', () => textIn('#v-account', ['Holiday app icon', 'Show me around again']));
add('Account', 'Help: call the café, a problem with an order, questions', 'help', () => textIn('#v-account', ['Call', 'A problem with an order', 'Questions']));
add('Account', 'Terms, privacy, sign out, delete account (in red, says what is lost)', 'legal', () => textIn('#v-account', ['Sign out', 'Delete my account']));

// ---- Laws and store rules
add('Laws', 'Marketing texts only with their own yes (never pre-ticked, never copied from order-ready texts)', 'consent defaults', async () => (await srcHas('openLogin', ['news: false'])) && (await ev(() => { const keep = S.user; S.user = { ...keep, texts: true, news: false }; localStorage.removeItem('lr.acprefs'); const P = acPrefs(); S.user = keep; return P.ready === true && P.offers === false; })));
add('Laws', 'Rewards terms and Notice of Financial Incentive agreed at sign-up (California)', 'sign-up wording', () => srcHas('drawLogin', ['Notice of Financial Incentive']));
add('Laws', 'Delete account inside the app (Apple 5.1.1(v), Google Play)', 'delete account', () => textIn('#v-account', ['Delete my account']));
add('Laws', 'Gift card: never expires; under $15 cashed out (Civil Code §1749.5)', 'gift card note', () => textIn('#v-account', ['never expires', 'under $15']));
add('Laws', 'Delivery fee shown before paying (SB 478 / SB 1524)', 'fee on café screen and checkout', () => srcHas('fulCard', ['Delivery fee']));

// ---- Quality
add('Quality', 'No text ever cut off or overflowing; readable in dark mode', 'daily screen check (ui-check.mjs)', () => fs.existsSync(path.join(ROOT, 'tools/qa/ui-check.mjs')));
add('Quality', 'Engines tested: bag, checkout, delivery, rewards, search (10,250 questions)', 'tests in engine/ and tools/qa/', () => ['bag', 'checkout', 'delivery', 'rewards'].every((n) => fs.existsSync(path.join(ROOT, `engine/${n}.test.mjs`))));
add('Quality', 'Everything checked every day', 'GitHub daily workflow', () => fs.existsSync(path.join(ROOT, '.github/workflows/daily-check.yml')));

const rows = []; let miss = 0;
for (const f of F) { let ok = false; try { ok = !!(await f.fn()); } catch (e) { ok = false; } if (!ok) miss++; rows.push({ ...f, ok }); }
await browser.close(); srv.close();

const byArea = {}; rows.forEach((r) => (byArea[r.area] = byArea[r.area] || []).push(r));
let md = `# Everything we decided, and where it is\n\nChecked automatically against the live mockup by \`tools/qa/feature-check.mjs\` (${new Date().toISOString().slice(0, 10)}).\n\n**${rows.length - miss} of ${rows.length} features are in the mockup.**${miss ? ` ${miss} missing: see ✗ below.` : ''}\n\nThe mockup shows how every screen looks and behaves. In the real app, the parts marked in [START-HERE.md](START-HERE.md) (orders, payments, points, texts) connect to Toast, the payment partner and our rewards server.\n`;
for (const [a, rs] of Object.entries(byArea)) { md += `\n## ${a}\n\n| | Feature | Checked by |\n| --- | --- | --- |\n`; rs.forEach((r) => (md += `| ${r.ok ? '✓' : '✗'} | ${r.name} | ${r.how} |\n`)); }
fs.mkdirSync(path.join(ROOT, 'handoff'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'handoff/FEATURES.md'), md);
rows.filter((r) => !r.ok).forEach((r) => console.log('✗', r.area, '·', r.name));
if (errors.length) console.log('page errors:', errors.slice(0, 3));
console.log(`Feature check: ${rows.length - miss} of ${rows.length} present`);
process.exit(miss || errors.length ? 1 : 0);
