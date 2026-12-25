// Rewards engine tests. Run: node engine/rewards.test.mjs
import fs from 'node:fs';
const Rewards = new Function(fs.readFileSync(new URL('./rewards-engine.js', import.meta.url), 'utf8') + '\nreturn Rewards;')();
const Checkout = new Function(fs.readFileSync(new URL('./checkout-engine.js', import.meta.url), 'utf8') + '\nreturn Checkout;')();
const cfg = JSON.parse(fs.readFileSync(new URL('../data/cafe.json', import.meta.url), 'utf8')).checkout;
let n = 0; const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } n++; };

ok(cfg.rewards.length <= 4, 'Toast allows at most four reward tiers');
let L = Rewards.ladder(72, cfg);
ok(L[0].ready && !L[1].ready && L[1].need === 28, '72 points: $2 off is ready, free coffee needs 28 more');
let x = Rewards.next(72, cfg);
ok(x.reward.id === 'r100' && x.need === 28 && x.pct === 72, 'next tier is free coffee, 72% of the way');
ok(Rewards.next(999, cfg).reward === null, 'past the top tier there is no next');
ok(Rewards.bonusNow(new Date(2026, 10, 25, 21, 0), cfg).times === 2, '9 pm is double points');
ok(Rewards.bonusNow(new Date(2026, 10, 25, 9, 0), cfg) === null, '9 am has no bonus');
ok(Rewards.nudge({ points: 72, earn: 30, cfg }).kind === 'unlock', 'an order that crosses a tier says it unlocks it');
x = Rewards.nudge({ points: 72, earn: 24, cfg });
ok(x.kind === 'close' && x.gap === 4 && x.dollars === 4, '4 points short says add $4');
ok(Rewards.nudge({ points: 0, earn: 5, cfg }) === null, 'far from a tier: no nudge');
ok(Rewards.nudge({ points: 72, earn: 24, cfg, times: 2 }).dollars === 2, 'double points halves the dollars needed');
ok(Rewards.birthday('11-23', new Date(2026, 10, 25)).daysLeft === 5, 'birthday drink lasts 7 days');
ok(!Rewards.birthday('06-14', new Date(2026, 10, 25)).ready, 'not your birthday week');

// free-item rewards in checkout
const lines = [{ id: 'latte', cat: 'lattes', name: 'Latte', unit: 6.5, qty: 1 }, { id: 'brownie', cat: 'pastries', name: 'Brownie', unit: 4.25, qty: 1 }];
let q = Checkout.quote({ lines, cfg, reward: 'r150', points: 160 });
ok(q.discount === 4.25 && q.reward.id === 'r150', 'free pastry takes the pastry off');
q = Checkout.quote({ lines, cfg, reward: 'r100', points: 160 });
ok(q.discount === 0 && q.notes[0].text === 'Add a coffee or tea to use this', 'free coffee with no coffee says what to add');
q = Checkout.quote({ lines, cfg, reward: 'r250', points: 300 });
ok(q.discount === 6.5, 'any drink takes the drink off, up to its cap');
q = Checkout.quote({ lines: [{ id: 'x', cat: 'frappes', name: 'Big frappe', unit: 9.5, qty: 1 }], cfg, reward: 'r250', points: 300 });
ok(q.discount === 8, 'a drink over the cap gets the cap off');
ok(Checkout.quote({ lines, cfg, times: 2 }).earn === 21, 'double points doubles what you earn');
// tiers (Copper, Brass, Gold Key)
let lv = Rewards.tier(122, cfg);
ok(lv.tier.id === 'copper' && lv.next.id === 'brass' && lv.need === 128, '122 points this year: Copper Key, 128 to Brass Key');
ok(Rewards.tier(250, cfg).tier.id === 'brass' && Rewards.tier(900, cfg).tier.id === 'gold' && Rewards.tier(900, cfg).next === null, 'tiers step at 250 and 750');
ok(Rewards.tier(500, cfg).pct === 50, 'halfway from Brass to Gold is 50%');
const log = [{ d: '2026-11-01', p: 25 }, { d: '2026-11-12', p: -50 }, { d: '2025-10-01', p: 400 }];
ok(Rewards.yearPoints(log, new Date(2026, 10, 25)) === 25, 'tiers count points earned in the last 12 months, not spent ones');
ok(Checkout.quote({ lines, cfg, times: 1.2 }).earn === 12, 'Brass Key earns 1.2 points per $1');
console.log(`rewards: ${n} passed`);
