// ---------- rewards (screen) ----------
// What the Rewards tab shows, top to bottom (see the analysis in RULES.md § Rewards):
//   points card + member code → birthday / double-points banner → the four rewards (Toast allows four)
//   → ways to earn faster → recent activity → how it works → holiday stickers.
// The engine decides (rewards-engine.js); this file only draws. Facts live in data/cafe.json.
/*REWARDS_ENGINE*/
const RW_ICON = {
  Tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.4"/>',
  Coffee: '<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 2.5v2.5M12 2.5v2.5"/>',
  CupSoda: '<path d="M6 8h12l-1.6 13H7.6z"/><path d="M5 8h14"/><path d="M12 8l2-5.5h3"/>',
  Muffin: '<path d="M5 12h14l-1.6 8.2a1 1 0 0 1-1 .8H7.6a1 1 0 0 1-1-.8z"/><path d="M5 12a3 3 0 0 1 1.2-5.6A5 5 0 0 1 12 3.5a5 5 0 0 1 5.8 2.9A3 3 0 0 1 19 12"/><path d="M10 12l.6 9M14 12l-.6 9"/>',
  Key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L20 3M16 7l3 3M18.5 4.5l2 2"/>',
  Check: '<path d="M4 12.5l5 5L20 6.5"/>',
  Lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  Moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  Cake: '<path d="M4 21h16v-8H4z"/><path d="M4 16.5c2 1.4 4 1.4 6 0s4-1.4 6 0 4 1.4 4 0"/><path d="M12 13V9.5"/><path d="M12 6.5c.8-.8.8-1.7 0-2.6-.8.9-.8 1.8 0 2.6z"/>',
  Join: '<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/>',
};
const rwi = (n, s = 22, c = C.INK, w = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RW_ICON[n] || ICONS[n] || ICONS.Star}</svg>`;
const RCFG = () => D.cafe.checkout;

// demo history for Bhargav: adds up to his 72 points
const ptsLog = () => store.get('ptslog', [
  { d: '2026-11-21', t: 'Iced dirty chai, croissant', p: 11 },
  { d: '2026-11-18', t: 'Turkey pesto panini, latte', p: 27 },
  { d: '2026-11-12', t: 'Used $2 off', p: -50 },
  { d: '2026-11-12', t: 'Breakfast burrito, cold brew', p: 21 },
  { d: '2026-11-03', t: 'Chicken caesar wrap, matcha latte, brownie', p: 38 },
  { d: '2026-11-01', t: 'Joined House Key Rewards', p: 25 },
]);
function logPoints(t, p) { const l = ptsLog(); l.unshift({ d: todayKey ? todayKey() : new Date().toISOString().slice(0, 10), t, p }); store.set('ptslog', l.slice(0, 40)); }
const rwDate = (d) => { const x = new Date(d + 'T12:00'); return isNaN(x) ? d : x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const rwSec = (title, body, aside = '') => `<section style="margin:0 20px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px"><h2 style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:600;font-size:21px">${title}</h2>${aside}</div>${body}</section>`;

// each tier's card, like a Starbucks Green / Gold / Reserve card: copper, brass, and a dark card with gold for the top
const TIER_LOOK = {
  copper: { bg: 'linear-gradient(135deg,#7A3F22 0%,#B86B43 48%,#8A4B2A 100%)', ink: '#FFF6EC', acc: '#F6D2B4', dot: '#B86B43' },
  brass: { bg: 'linear-gradient(135deg,#5E4519 0%,#A27E35 48%,#6E521F 100%)', ink: '#FFF8EA', acc: '#F6DFA6', dot: '#A27E35' },
  gold: { bg: 'linear-gradient(135deg,#17100C 0%,#2B1D16 55%,#3B2A1D 100%)', ink: '#F6E7C4', acc: '#E8C77A', dot: '#2B1D16', bar: '#C9A24E', edge: 'inset 0 0 0 1.5px rgba(232,199,122,.55),' },
};
const myTier = () => Rewards.tier(S.user ? Rewards.yearPoints(ptsLog(), now()) : 0, RCFG());
function syncLevel() { if (!S.user) return; const n = myTier().tier.name; if (S.user.tier !== n) { S.user.tier = n; store.set('user', S.user); } }
const tierChip = (t, size = 13) => `<span style="display:inline-flex;align-items:center;gap:6px;font-size:${size}px;font-weight:700;white-space:nowrap"><span style="flex:none;width:${size + 5}px;height:${size + 5}px;border-radius:50%;background:${TIER_LOOK[t.id].bg};display:inline-flex;align-items:center;justify-content:center">${rwi('Key', size - 2, TIER_LOOK[t.id].ink, 2.4)}</span>${t.name}</span>`;
function tierCard(t, u, pts) {
  const L = TIER_LOOK[t.id], since = u && u.since ? u.since : 'Nov 2026';
  return `<section aria-label="Your ${t.name} card" style="margin:0 20px;min-height:214px;border-radius:22px;padding:18px 20px;background-color:${L.dot};background-image:${L.bg};color:${L.ink};display:flex;flex-direction:column;justify-content:space-between;gap:14px;box-shadow:${L.edge || ''}0 16px 32px -14px rgba(43,29,22,.6);position:relative;overflow:hidden">
    <svg width="210" height="210" viewBox="0 0 24 24" fill="none" stroke="${L.ink}" stroke-width="1" stroke-linecap="round" aria-hidden="true" style="position:absolute;right:-46px;bottom:-56px;opacity:.13">${RW_ICON.Key}</svg>
    <div style="display:flex;align-items:center;gap:10px;position:relative"><span style="flex:none;width:40px;height:40px;border-radius:20px;background:#F6F0E6;display:flex;align-items:center;justify-content:center"><img src="brand/logo-clear.png" alt="" width="30" height="28"></span><span style="font-size:11px;font-weight:800;letter-spacing:1.6px;color:${L.acc}">HOUSE KEY REWARDS</span></div>
    <div style="display:flex;flex-direction:column;gap:2px;position:relative"><span style="font-size:12.5px;font-weight:600;color:${L.acc}">${u ? 'Your tier' : 'Your first tier'}</span><span style="font-family:Fraunces,Georgia,serif;font-size:34px;line-height:1.05;font-weight:600;letter-spacing:-.4px">${t.name}</span></div>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;position:relative"><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><b style="font-size:15px;white-space:normal">${u ? u.name + (u.last ? ' ' + u.last : '') : 'You'}</b><span style="font-size:12px;color:${L.acc}">${u ? 'Member since ' + since : 'Free to join'}</span></span>${u ? `<span style="flex:none;text-align:right"><span style="display:block;font-family:Fraunces,Georgia,serif;font-size:34px;line-height:1;font-weight:600;font-variant-numeric:tabular-nums">${pts}</span><span style="font-size:12px;color:${L.acc}">points</span></span>` : ''}</div>
  </section>`;
}

function rRewards() {
  const v = $('#v-rewards'), cfg = RCFG(), u = S.user, pts = u ? u.points || 0 : 0, at = now();
  const head = `<div style="position:relative;height:56px;margin:4px 20px 8px;display:flex;align-items:center;justify-content:center"><img src="brand/logo-clear.png" alt="Living Room Coffeehouse" width="54" height="51" style="position:absolute;left:-2px;top:50%;transform:translateY(-50%);display:block"><h1 style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:28px;letter-spacing:-.5px">Rewards</h1></div>`; // same header as Order
  syncLevel();
  const tr = myTier(), T = tr.all, yp = u ? Rewards.yearPoints(ptsLog(), at) : 0;
  const nx = Rewards.next(pts, cfg), bonus = Rewards.bonusNow(at, cfg), bd = u && Rewards.birthday(u.bday, at);
  const perk = (t, on) => `<div style="display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4"><span style="flex:none;width:22px;height:22px;border-radius:11px;background:${on ? C.PT : C.TINT};display:flex;align-items:center;justify-content:center;margin-top:-1px">${rwi(on ? 'Check' : 'Lock', 13, on ? C.RED : C.MUT, 2.6)}</span><span style="white-space:normal;color:${on ? C.INK : C.MUT}">${t}</span></div>`;
  const box = (inner, pad = '16px') => `<div style="background:${C.SURF};border-radius:20px;padding:${pad};box-shadow:${C.EL1};display:flex;flex-direction:column;gap:12px">${inner}</div>`;

  // 1 · the card: your tier comes first
  const card = tierCard(u ? tr.tier : T[0], u, pts);
  const under = u ? `<div style="margin:-10px 20px 0">${btn(`${icon('QR code', 18, C.INK, 2)} Show my member code`, 'light', 'm', `width:100%;box-shadow:${C.EL1}`, 'id="rw-code"')}</div>`
    : `<div style="margin:-6px 20px 0;display:flex;flex-direction:column;gap:10px"><h2 style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:24px;line-height:1.2">Join the house. Get your key.</h2><p style="margin:0;font-size:14.5px;line-height:1.5;color:${C.MUT}">Free with your phone number. You start at Copper Key with <b style="color:${C.INK}">25 points</b>, halfway to your first reward.</p>${btn('Join free', 'filled', 'l', 'width:100%', 'id="rw-join"')}<span style="font-size:12.5px;color:${C.MUT};text-align:center">Already a member? Same button.</span></div>`;

  // 2 · how close the next tier is
  const track = `<div style="display:flex;align-items:center;margin:4px 2px 0">${T.map((t, k) => `${k ? `<span style="flex:1;height:5px;border-radius:3px;background:${C.TINT};overflow:hidden"><span style="display:block;height:5px;width:${k <= tr.index ? 100 : k === tr.index + 1 ? tr.pct : 0}%;background:${TIER_LOOK[t.id].bar || TIER_LOOK[t.id].dot}"></span></span>` : ''}<span style="flex:none;width:26px;height:26px;border-radius:13px;background:${k <= tr.index ? TIER_LOOK[t.id].bg : C.TINT};display:flex;align-items:center;justify-content:center">${rwi(k <= tr.index ? 'Key' : 'Lock', 13, k <= tr.index ? TIER_LOOK[t.id].ink : C.MUT, 2.4)}</span>`).join('')}</div><div style="display:flex;justify-content:space-between;gap:6px;font-size:12px;font-weight:700;color:${C.MUT}">${T.map((t, k) => `<span style="text-align:${k === 0 ? 'left' : k === T.length - 1 ? 'right' : 'center'}">${t.name.replace(' Key', '')}${t.min ? `<br><span style="font-weight:500">${t.min} points</span>` : '<br><span style="font-weight:500">Join</span>'}</span>`).join('')}</div>`;
  const progress = u ? `<section style="margin:0 20px">${box(`<span style="font-size:15.5px;line-height:1.4;white-space:normal">${tr.next ? `<b>${tr.need} points</b> to ${tr.next.name}` : `You hold the <b>${tr.tier.name}</b>. Thank you for making this your living room.`}</span>${track}<span style="font-size:12.5px;line-height:1.45;color:${C.MUT};white-space:normal">${yp} points earned in the last 12 months. Tiers count what you earn, not what you spend, so using a reward never moves you down. Reach a tier and it’s yours for 12 months.</span>`)}</section>` : '';

  // 3 · today
  const banners = [
    bd && bd.ready ? `<div style="display:flex;gap:12px;align-items:center;background:${C.PT};border-radius:18px;padding:14px 16px">${rwi('Cake', 26, C.RED)}<span style="flex:1;font-size:14px;line-height:1.4;white-space:normal"><b>Happy birthday, ${u.name}!</b> A free drink is on us for ${bd.daysLeft} more day${bd.daysLeft === 1 ? '' : 's'}.</span></div>` : '',
    bonus ? `<div style="display:flex;gap:12px;align-items:center;background:#F3E7CF;border-radius:18px;padding:14px 16px">${rwi('Moon', 24, '#8C6A2C')}<span style="flex:1;font-size:14px;line-height:1.4;white-space:normal"><b>Double points right now.</b> Every order until close earns 2×.</span></div>` : '',
  ].join('');

  // 4 · what your tier gets you, then what the next one adds
  const mine = u ? tr.tier : T[0];
  const benefits = rwSec(`Your ${mine.name} benefits`, box(mine.perks.map((t) => perk(t, true)).join(''), '16px 16px'));
  const unlock = tr.next || (!u && T[1]) ? rwSec(`Unlock at ${(tr.next || T[1]).name}`, box(`${(tr.next || T[1]).perks.map((t) => perk(t, false)).join('')}<span style="font-size:12.5px;color:${C.MUT}">${(tr.next || T[1]).keep}.</span>`, '16px 16px')) : '';
  const all = `<details style="margin:-8px 20px 0"><summary style="cursor:pointer;font-size:14px;font-weight:700;color:${C.RED};padding:8px 0;min-height:44px;display:flex;align-items:center">Compare all three tiers</summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:6px">${T.map((t) => `<div style="border-radius:18px;padding:14px 16px;box-shadow:inset 0 0 0 1px ${C.LINE};display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center">${tierChip(t, 14)}<span style="font-size:12.5px;color:${C.MUT};text-align:right;white-space:normal">${t.keep}</span></div>${t.perks.map((x) => `<span style="font-size:13.5px;line-height:1.4;white-space:normal">· ${x}</span>`).join('')}</div>`).join('')}</div></details>`;

  // 5 · spend your points: a bar with the four rewards on it, then the rewards
  const top = Math.max(...cfg.rewards.map((r) => r.points)), at01 = (n) => Math.min(100, (n / top) * 100);
  const bar = `<div style="position:relative;height:40px;margin:2px 10px 0"><span style="position:absolute;left:0;right:0;top:9px;height:8px;border-radius:4px;background:${C.TINT}"></span><span style="position:absolute;left:0;top:9px;height:8px;border-radius:4px;width:${at01(pts)}%;background:${C.RED}"></span>${cfg.rewards.map((r) => `<span style="position:absolute;left:${at01(r.points)}%;top:4px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:3px"><span style="width:18px;height:18px;border-radius:9px;background:${pts >= r.points ? C.RED : C.SURF};box-shadow:inset 0 0 0 2px ${pts >= r.points ? C.RED : '#D8CBB8'}"></span><span style="font-size:11px;font-weight:700;color:${pts >= r.points ? C.INK : C.MUT}">${r.points}</span></span>`).join('')}</div>`;
  const ladder = Rewards.ladder(pts, cfg).map((r) => {
    const right = !u ? `<span style="flex:none;font-size:13px;color:${C.MUT};white-space:nowrap">${r.points} points</span>`
      : r.ready ? btn('Use', 'filled', 's', 'flex:none', `data-use="${r.id}" aria-label="Use ${r.label}"`)
      : `<span style="flex:none;font-size:13px;color:${C.MUT};text-align:right;white-space:nowrap">${r.need} more</span>`;
    return `<div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid ${C.LINE}">
      <span style="flex:none;width:44px;height:44px;border-radius:22px;background:${r.ready && u ? C.PT : C.TINT};display:flex;align-items:center;justify-content:center">${rwi(r.icon, 21, r.ready && u ? C.RED : C.MUT)}</span>
      <span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-size:15px;font-weight:700;white-space:normal">${r.label}</span><span style="font-size:12.5px;color:${C.MUT};white-space:normal">${r.points} points${r.needs ? ` · any ${r.needs.replace(/^an? /, '')} up to ${money(r.max)}` : ''}</span></span>${right}</div>`;
  }).join('');
  const spend = rwSec(u ? 'Spend your points' : 'What points get you', box(`${u ? `<span style="font-size:15px;line-height:1.4;white-space:normal">${nx.reward ? `<b>${pts} points.</b> ${nx.need} more for ${nx.reward.label.toLowerCase()}.` : `<b>${pts} points.</b> Every reward is yours to pick.`}</span>${bar}` : ''}<div style="display:flex;flex-direction:column;margin-bottom:-12px">${ladder}</div><span style="font-size:12.5px;line-height:1.45;color:${C.MUT};white-space:normal;padding-top:10px;border-top:1px solid ${C.LINE}">A reward uses all its points, even if your item costs less. One reward per order.</span>`));

  // 6 · earn faster, activity, how it works
  const earn = rwSec('Earn faster', (cfg.bonuses || []).map((b) => `<div style="display:flex;gap:12px;align-items:center;padding:4px 0"><span style="flex:none;width:40px;height:40px;border-radius:20px;background:${C.TINT};display:flex;align-items:center;justify-content:center">${rwi(b.id === 'late' ? 'Moon' : b.id === 'bday' ? 'Cake' : 'Join', 20, C.INK)}</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><b style="font-size:14.5px;white-space:normal">${b.label}</b><span style="font-size:13px;line-height:1.4;color:${C.MUT};white-space:normal">${b.detail}</span></span></div>`).join(''));
  const log = ptsLog().slice(0, 6);
  const activity = u ? rwSec('Activity', `<div style="background:${C.SURF};border-radius:18px;box-shadow:${C.EL1};padding:4px 16px">${log.map((e, i) => `<div style="display:flex;gap:12px;align-items:center;padding:12px 0;${i ? `border-top:1px solid ${C.LINE}` : ''}"><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:14px;white-space:normal">${e.t}</span><span style="font-size:12px;color:${C.MUT}">${rwDate(e.d)}</span></span><b style="flex:none;font-size:14.5px;font-variant-numeric:tabular-nums;color:${e.p >= 0 ? '#2E7D4F' : C.INK}">${e.p >= 0 ? '+' : '−'}${Math.abs(e.p)}</b></div>`).join('')}</div>`) : '';
  const how = rwSec('How it works', `<div style="display:flex;flex-direction:column;gap:10px;font-size:14px;line-height:1.45;color:${C.INK}">${[
    `<b>${cfg.pointsPerDollar} point for every $1</b>, more at Brass and Gold Key, in the app, on our website and at the counter. At the register, just give your phone number.`,
    'Points and tiers work at all three cafés: College Area, La Jolla and Rancho San Diego.',
    'Orders through DoorDash, Uber Eats or Grubhub don’t earn points. Order here instead.',
    'Gift card purchases don’t earn points. Points have no cash value.',
  ].map((t) => `<div style="display:flex;gap:10px"><span style="flex:none;width:6px;height:6px;border-radius:3px;background:${C.RED};margin-top:8px"></span><span style="white-space:normal">${t}</span></div>`).join('')}</div>`);

  const parts = u ? [card, under, progress, banners ? `<div style="margin:0 20px;display:flex;flex-direction:column;gap:10px">${banners}</div>` : '', spend, benefits, unlock, all, earn, activity, how]
    : [card, under, banners ? `<div style="margin:0 20px;display:flex;flex-direction:column;gap:10px">${banners}</div>` : '', benefits, unlock, all, spend, earn, how];
  v.innerHTML = `<div class="scroll" style="position:absolute;inset:0;overflow-y:auto;padding-top:50px;padding-bottom:120px">${head}<div style="display:flex;flex-direction:column;gap:24px">${parts.filter(Boolean).join('')}<div style="margin:0 20px">${stickersHTML()}</div><p style="margin:0 20px;font-size:11.5px;color:${C.MUT};text-align:center;white-space:normal">Concept demo · tiers, points and rewards are placeholders until the café sets its program</p></div></div>`;

  const j = $('#rw-join'); if (j) j.onclick = () => openLogin(() => go('rewards'));
  const cd = $('#rw-code'); if (cd) cd.onclick = openMemberCode;
  $$('#v-rewards [data-use]').forEach((b) => (b.onclick = () => useReward(b.dataset.use)));
}

// "Use" puts the reward on your next checkout; if the bag doesn't have what it's for, send them to pick one
function useReward(id) {
  const r = RCFG().rewards.find((x) => x.id === id); if (!r) return;
  S.pendingReward = id;
  const fits = !r.cats || S.bag.some((x) => r.cats.includes(MENU[lineId(x)].cat));
  if (S.bag.length && fits) { go('order'); openCheckout(); return; }
  go('order'); toast(r.cats ? `Pick ${r.needs}. ${r.short} is on at checkout.` : `${r.short} is on at checkout`);
}

// a member code to scan at the register (demo pattern; the real code comes from the rewards service)
function openMemberCode() {
  const ph = (String((S.user && S.user.phone) || '') .replace(/\D/g, '').slice(-10)).padStart(10, '0').replace(/^0{10}$/, '6195550123'), digits = (ph + '73919').split('').map(Number);
  let x = 0, bars = '';
  for (let i = 0; i < 46; i++) { const w = 1 + ((digits[i % digits.length] + i) % 3); if (i % 2 === 0) bars += `<rect x="${x}" y="0" width="${w * 2}" height="70" fill="${C.INK}"/>`; x += w * 2 + 1; }
  const pretty = `(${ph.slice(0, 3)}) ${ph.slice(3, 6)}-${ph.slice(6)}`;
  $('#sheet .sheet').innerHTML = `<span style="width:36px;height:5px;border-radius:3px;background:#D8CBB8;margin:0 auto"></span><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:600;font-size:24px">Your member code</h2><button class="press" id="b-x" aria-label="Close" style="width:36px;height:36px;border-radius:18px;border:0;background:${C.TINT};display:flex;align-items:center;justify-content:center">${icon('Close', 16, C.INK, 2.4)}</button></div>
    <div style="background:#fff;border-radius:18px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:10px;box-shadow:inset 0 0 0 1px ${C.LINE}"><svg width="100%" height="70" viewBox="0 0 ${x} 70" preserveAspectRatio="none" role="img" aria-label="Member barcode">${bars}</svg><span style="font-size:15px;font-weight:700;letter-spacing:1px;font-variant-numeric:tabular-nums">${pretty}</span></div>
    <span style="font-size:14px;line-height:1.5;color:${C.MUT};text-align:center;white-space:normal">Show this at the counter to earn or use points. You can also just tell them your phone number.</span>`;
  openSheet(); $('#b-x').onclick = () => closeSheet();
}
// ---------- end rewards ----------
