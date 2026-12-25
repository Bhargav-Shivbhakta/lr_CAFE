// GENERATED from engine/rewards-engine.js by engine/build-modules.mjs. Do not edit here: edit engine/rewards-engine.js and run it again.
// Rewards engine: pure, no screen code. Screens ask it; data/cafe.json (checkout.rewards, checkout.bonuses) holds the facts.
//   Rewards.ladder(points, cfg)   → every reward tier, with ready / how many points still needed
//   Rewards.next(points, cfg)     → the next tier to reach and how far along you are (0–100)
//   Rewards.bonusNow(at, cfg)     → the double-points bonus running at that time, or null
//   Rewards.nudge({ points, earn, cfg, ppd }) → the line that gets people to add one more thing
//   Rewards.birthday(bday, at)    → is the birthday drink ready, and for how many more days
//   Rewards.tier(yearPts, cfg)    → your tier (Copper, Brass, Gold Key), how fast it earns, and the next tier
//   Rewards.yearPoints(log, at)   → points earned (not spent) in the last 12 months, which is what tiers count
// In the real app the points come from our rewards service, which Toast sends every order to.
const Rewards = (() => {
  const tiers = (cfg) => [...cfg.rewards].sort((a, b) => a.points - b.points);
  function ladder(points, cfg) {
    return tiers(cfg).map((r) => ({ ...r, ready: points >= r.points, need: Math.max(0, r.points - points) }));
  }
  function next(points, cfg) {
    const t = tiers(cfg), n = t.find((r) => points < r.points);
    if (!n) return { reward: null, need: 0, pct: 100 };
    return { reward: n, need: n.points - points, pct: Math.max(0, Math.min(100, Math.round((points / n.points) * 100))) };
  }
  function bonusNow(at, cfg) {
    for (const b of cfg.bonuses || []) {
      if (!b.times || !b.from) continue;
      const [h, m] = b.from.split(':').map(Number);
      if (at.getHours() * 60 + at.getMinutes() >= h * 60 + m) return b;
    }
    return null;
  }
  // after this order, does a reward unlock? if not, is it close enough that one small add gets there?
  function nudge({ points, earn, cfg, times = 1 }) {
    const after = points + earn, n = next(points, cfg).reward;
    if (!n) return null;
    if (after >= n.points) return { kind: 'unlock', reward: n, text: `This order unlocks ${n.label.toLowerCase()}` };
    const gap = n.points - after, dollars = Math.ceil(gap / (cfg.pointsPerDollar * times));
    if (dollars <= 6) return { kind: 'close', reward: n, gap, dollars, text: `${gap} points from ${n.label.toLowerCase()}. Add $${dollars} more to get there.` };
    return null;
  }
  function birthday(bday, at) { // bday 'MM-DD'; ready on the day and for 7 days
    if (!bday) return null;
    const [mo, d] = bday.split('-').map(Number);
    for (const y of [at.getFullYear(), at.getFullYear() - 1]) {
      const start = new Date(y, mo - 1, d), days = Math.floor((at - start) / 864e5);
      if (days >= 0 && days < 7) return { ready: true, daysLeft: 7 - days };
    }
    return { ready: false };
  }
  function tier(yearPts, cfg) {
    const L = [...(cfg.tiers || [{ id: 'copper', name: 'Copper Key', min: 0, times: 1, perks: [] }])].sort((a, b) => a.min - b.min);
    let i = 0; L.forEach((l, k) => { if (yearPts >= l.min) i = k; });
    const cur = L[i], nxt = L[i + 1] || null;
    return { tier: cur, next: nxt, need: nxt ? nxt.min - yearPts : 0, pct: nxt ? Math.max(0, Math.min(100, Math.round(((yearPts - cur.min) / (nxt.min - cur.min)) * 100))) : 100, all: L, index: i };
  }
  function yearPoints(log, at) {
    const from = at - 365 * 864e5;
    return (log || []).filter((e) => e.p > 0 && new Date(e.d + 'T12:00') >= from).reduce((s, e) => s + e.p, 0);
  }
  return { ladder, next, bonusNow, nudge, birthday, tier, yearPoints };
})();
export { Rewards };
export default Rewards;
