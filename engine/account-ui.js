// ---------- account (screen) ----------
// What the Account tab shows, top to bottom:
//   you (name, phone, tier, points) → past orders with "Order again" → your info → saved addresses → payment
//   → your café → notifications → the app (holiday icon, tour) → help → terms, privacy, sign out, delete account.
// Card numbers never live in the app: the payment partner keeps them; we only show "ending in 4242".
const AC_ICON = {
  Phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  Mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
  Card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
  Gift: '<rect x="3.5" y="9" width="17" height="11.5" rx="1.5"/><path d="M2.5 9h19M12 9v11.5"/><path d="M12 9C10 5 6.5 5 6.5 7.2S9.5 9 12 9zM12 9c2-4 5.5-4 5.5-1.8S14.5 9 12 9z"/>',
  Help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7"/><path d="M12 17.2v.01"/>',
  Doc: '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
  Out: '<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
  Trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  Chev: '<path d="M9 5l7 7-7 7"/>',
  Sort: '<path d="M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5"/>',
  Refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
};
const aci = (n, s = 20, c = C.INK, w = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AC_ICON[n] || RW_ICON[n] || ICONS[n] || ICONS.Settings}</svg>`;
const prettyPhone = (p) => { const d = String(p || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : ''; };
// order history: what a receipt needs. Demo history for Bhargav uses real menu ids; totals come from the checkout engine.
const OH_SEED = [
  { no: 1063, at: '2026-11-21T08:12', cafe: 'College Area', ful: 'pickup', pay: 'Apple Pay', lines: [{ id: 'dirty-chai', qty: 1, summary: 'Iced · oat milk' }, { id: 'plain-croissant', qty: 1 }] },
  { no: 1052, at: '2026-11-18T13:40', cafe: 'College Area', ful: 'dine', table: '14', pay: 'Visa ending in 4242', tip: 0.18, lines: [{ id: 'caesar-wrap', qty: 1 }, { id: 'matcha', qty: 1, summary: 'Hot · oat milk' }] },
  { no: 1041, at: '2026-11-12T09:05', cafe: 'College Area', ful: 'pickup', pay: 'Apple Pay', reward: 'r50', lines: [{ id: 'breakfast-burrito', qty: 1 }, { id: 'cold-brew', qty: 1 }] },
  { no: 1037, at: '2026-11-08T19:22', cafe: 'College Area', ful: 'delivery', to: '5500 Campanile Dr, Apt 214', pay: 'Apple Pay', tip: 0.2, status: 'refunded', refund: 'a missing cookie', refundAmt: 2.25, lines: [{ id: 'falafel-wrap', qty: 1 }, { id: 'choc-chip-cookie', qty: 2 }] },
  { no: 1022, at: '2026-11-03T12:30', cafe: 'College Area', ful: 'pickup', pay: 'Visa ending in 4242', lines: [{ id: 'caesar-wrap', qty: 1 }, { id: 'matcha', qty: 1 }, { id: 'brownie', qty: 1 }] },
  { no: 998, at: '2026-10-27T21:10', cafe: 'La Jolla', ful: 'dine', table: '6', pay: 'Apple Pay', lines: [{ id: 'house-coffee', qty: 2 }, { id: 'blueberry-scone', qty: 1 }] },
  { no: 975, at: '2026-10-14T07:55', cafe: 'College Area', ful: 'pickup', pay: 'Apple Pay', lines: [{ id: 'cold-brew', qty: 1 }, { id: 'plain-croissant', qty: 1 }] },
];
const pastOrders = () => store.get('orders', OH_SEED);
// the receipt numbers for an order: saved ones as placed, demo ones worked out by the checkout engine
function ohQuote(o) {
  if (o.q) return o.q;
  const lines = o.lines.filter((l) => MENU[l.id]).map((l) => ({ id: l.id, cat: MENU[l.id].cat, name: MENU[l.id].name, unit: MENU[l.id].price, qty: l.qty }));
  return Checkout.quote({ lines, cfg: RCFG(), ful: o.ful, tip: o.tip ? { pct: o.tip } : null, reward: o.reward || null, points: 9999 });
}
function saveOrder(o) {
  const l = pastOrders();
  l.unshift({ no: o.no, at: new Date(o.at || o.placed).toISOString().slice(0, 16), cafe: o.cafe, ful: o.ful, table: o.table, to: S.ful === 'delivery' && S.addr ? S.addr.street : '', pay: { apple: 'Apple Pay', card: 'Visa ending in 4242', new: 'Credit card', gift: 'Living Room gift card' }[S.payUsed] || 'Apple Pay',
    lines: o.lines.map((x) => { let ch = {}; try { ch = JSON.parse((x.key || '').split('|')[1] || '{}') || {}; } catch {} return { id: x.id, qty: x.qty, summary: x.summary || '', unit: x.unit, ch }; }),
    q: { subtotal: o.q.subtotal, discount: o.q.discount, fee: o.q.fee, tax: o.q.tax, tip: o.q.tip, total: o.q.total, earn: o.q.earn, reward: o.q.reward ? { label: o.q.reward.label, points: o.q.reward.points } : null, promo: o.q.promo ? { code: o.q.promo.code } : null } });
  store.set('orders', l.slice(0, 60));
}
const FUL_NAME = { pickup: 'Pickup', dine: 'Dine in', delivery: 'Delivery' };
const ohWhen = (o) => { const d = new Date(o.at); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
const ohNames = (o) => { const ls = o.lines.filter((l) => MENU[l.id]); return ls.map((l) => (l.qty > 1 ? l.qty + ' × ' : '') + MENU[l.id].name).join(', '); };
const acPrefs = () => store.get('acprefs', { ready: !(S.user && S.user.texts === false), offers: !!(S.user && S.user.news), news: !!(S.user && S.user.news), defMode: 'pickup', kiticon: true } /* marketing texts only with their own yes (TCPA): never copied from order-ready texts */);

function rAccount() {
  const v = $('#v-account'), u = S.user, P = acPrefs();
  const head = `<div style="position:relative;height:56px;margin:4px 20px 8px;display:flex;align-items:center;justify-content:center"><img src="brand/logo-clear.png" alt="Living Room Coffeehouse" width="54" height="51" style="position:absolute;left:-2px;top:50%;transform:translateY(-50%);display:block"><h1 style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:28px;letter-spacing:-.5px">Account</h1></div>`;
  const group = (title, rows) => `<section style="margin:0 20px;display:flex;flex-direction:column;gap:8px">${title ? `<h2 style="margin:0 4px;font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:${C.MUT}">${title}</h2>` : ''}<div style="background:${C.SURF};border-radius:18px;box-shadow:${C.EL1};overflow:hidden">${rows.filter(Boolean).map((r, i) => (i ? `<div style="height:1px;background:${C.LINE};margin-left:56px"></div>` : '') + r).join('')}</div></section>`;
  const row = (ic, title, sub, right, attrs = '', color = C.INK) => { const tag = attrs === 'data-noop="1"' ? 'div' : 'button'; return `<${tag} ${tag === 'button' ? 'class="press"' : ''} ${attrs} style="width:100%;min-height:58px;border:0;background:none;color:${color};display:flex;align-items:center;gap:14px;padding:10px 16px;text-align:left;white-space:normal"><span style="flex:none;width:26px;display:flex;justify-content:center">${aci(ic, 21, color)}</span><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:15px;font-weight:600">${title}</span>${sub ? `<span style="font-size:12.5px;line-height:1.4;color:${C.MUT}">${sub}</span>` : ''}</span>${right === undefined ? aci('Chev', 16, C.MUT, 2.2) : right}</${tag}>`; };
  const sw = (on) => `<span aria-hidden="true" style="flex:none;width:50px;height:30px;border-radius:15px;background:${on ? C.RED : C.LINE};position:relative;transition:background 200ms"><span style="position:absolute;top:3px;left:${on ? 23 : 3}px;width:24px;height:24px;border-radius:12px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left 200ms"></span></span>`;
  const tog = (ic, title, sub, key) => row(ic, title, sub, sw(P[key]), `role="switch" aria-checked="${!!P[key]}" data-pref="${key}"`);
  const cafe = (D.cafes.find((x) => x.id === (S.fav || S.cafe)) || D.cafes[0]);

  // 1 · you
  let top;
  if (u) {
    const tr = myTier(), L = TIER_LOOK[tr.tier.id], ini = ((u.name || '?')[0] + ((u.last || '')[0] || '')).toUpperCase();
    top = `<section style="margin:0 20px;background:${C.SURF};border-radius:22px;box-shadow:${C.EL1};padding:18px;display:flex;flex-direction:column;gap:14px">
      <div style="display:flex;gap:14px;align-items:center"><span style="flex:none;width:60px;height:60px;border-radius:30px;background-color:${L.dot};background-image:${L.bg};color:${L.ink};display:flex;align-items:center;justify-content:center;font-family:Fraunces,Georgia,serif;font-size:24px;font-weight:600">${ini}</span>
        <span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><b style="font-family:Fraunces,Georgia,serif;font-size:22px;font-weight:600;line-height:1.15;white-space:normal">${u.name}${u.last ? ' ' + u.last : ''}</b><span style="font-size:13px;color:${C.MUT}">${prettyPhone(u.phone) || 'Phone on file'}</span></span></div>
      <button class="press" id="ac-rw" style="border:0;border-radius:16px;background:${C.TINT};color:${C.INK};min-height:56px;padding:10px 14px;display:flex;align-items:center;gap:12px;text-align:left">${tierChip(tr.tier, 14)}<span style="flex:1;font-size:13.5px;color:${C.MUT};text-align:right;white-space:normal"><b style="color:${C.INK};font-variant-numeric:tabular-nums">${u.points || 0}</b> points</span>${aci('Chev', 16, C.MUT, 2.2)}</button>
    </section>`;
  } else {
    top = `<section style="margin:0 20px;background:${C.SURF};border-radius:22px;box-shadow:${C.EL1};padding:20px;display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center">
      <span style="width:64px;height:64px;border-radius:32px;background:${C.TINT};display:flex;align-items:center;justify-content:center">${icon('Account', 30, C.MUT, 1.8)}</span>
      <h2 style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:24px">Sign in or join</h2>
      <p style="margin:0;font-size:14.5px;line-height:1.5;color:${C.MUT}">Keep your orders, addresses and points in one place. It takes your phone number and a code.</p>
      ${btn('Sign in or join', 'filled', 'l', 'width:100%', 'id="ac-in"')}</section>`;
  }

  // 2 · orders: one row that opens the full history (with receipts)
  const po = pastOrders(), last = po[0];
  const orders = u ? group('Orders', [
    S.order ? row('Clock', 'Order in progress', `#${S.order.no} · ${S.order.cafe}`, `<span style="flex:none;font-size:13px;font-weight:700;color:${C.RED}">Track</span>`, 'id="ac-track"') : '',
    row('Bag', 'Order history', last ? `${po.length} order${po.length === 1 ? '' : 's'} · last on ${rwDate(last.at.slice(0, 10))}` : 'Your orders will show up here', undefined, 'id="ac-hist"'),
    last ? row('Refresh', 'Order your last one again', ohNames(last), undefined, 'id="ac-last"') : '',
  ]) : '';

  // 3 · your info, addresses, payment
  const info = u ? group('Your info', [
    row('Account', 'Name', `${u.name}${u.last ? ' ' + u.last : ''}`, undefined, 'data-edit="name"'),
    row('Phone', 'Phone', `${prettyPhone(u.phone) || 'Add your phone'} · changed with a text code`, undefined, 'data-edit="phone"'),
    row('Mail', 'Email', u.email ? `${u.email}${u.emailOk === false ? ' · not confirmed yet' : ''}` : 'Optional. For receipts.', undefined, 'data-edit="email"'),
    row('Cake', 'Birthday', u.bday ? `${new Date(2000, +u.bday.split('-')[0] - 1, +u.bday.split('-')[1]).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} · set once, for your birthday drink` : 'Add it for a free birthday drink', u.bday ? '' : undefined, u.bday ? 'data-edit="bdayset"' : 'data-edit="bday"'),
  ]) : '';
  const addr = (u && u.addresses) || [];
  const places = u ? group('Saved addresses', [
    ...addr.map((a, i) => row('Location', a.label || (a.kind ? a.kind[0].toUpperCase() + a.kind.slice(1) : 'Address'), [a.street, a.unit && a.unit !== 'none' ? a.unit : '', a.zip].filter(Boolean).join(', '), `<button class="press" data-rmaddr="${i}" aria-label="Remove this address" style="flex:none;width:44px;height:44px;border:0;background:none;display:flex;align-items:center;justify-content:center">${aci('Trash', 18, C.MUT, 2)}</button>`, `data-noop="1"`)),
    row('Plus', addr.length ? 'Add another address' : 'Add an address', addr.length ? '' : 'For delivery. You can also add one at checkout.', undefined, 'id="ac-addaddr"', C.RED),
  ]) : '';
  const pay = u ? group('Payment', [
    row('Card', 'Apple Pay', 'Your default way to pay', `<span style="font-size:12.5px;font-weight:700;color:#2E7D4F">Default</span>`, 'data-noop="1"'),
    row('Card', 'Visa ending in 4242', 'Expires 08/29', undefined, 'data-pay="card"'),
    row('Gift', 'Living Room gift card', '$25.00 left · never expires · under $15 can be cashed out at the counter', undefined, 'data-pay="gift"'),
    `<p style="margin:0;padding:10px 16px 14px 56px;font-size:12.5px;line-height:1.45;color:${C.MUT}">Card numbers are kept by our payment partner, never in this app.</p>`,
  ]) : '';

  // 4 · your café, notifications
  const where = group('Your café', [
    row('Location', cafe.name, `${S.fav ? 'Your café' : 'Last visited'} · ${cafe.addr}`, `<span style="flex:none;font-size:13px;font-weight:700;color:${C.RED}">Change</span>`, 'id="ac-cafe"'),
    row('Bag', 'Usually order for', { pickup: 'Pickup', dine: 'Dine in', delivery: 'Delivery' }[P.defMode], `<span style="flex:none;font-size:13px;font-weight:700;color:${C.RED}">Change</span>`, 'id="ac-mode"'),
  ]);
  const notes = u ? group('Notifications', [
    tog('Bell', 'Order updates', 'A text when your order is ready', 'ready'),
    tog('Star', 'Rewards and offers', 'Double points days, birthday drink, new rewards', 'offers'),
    tog('Event', 'News and events', 'Run club, live music, new seasonal drinks', 'news'),
  ]) : '';

  // 5 · the app, help, legal
  const app = group('The app', [
    `<div style="display:flex;gap:14px;align-items:center;padding:12px 16px">${appIconHTML(S.kit)}<span style="flex:1;min-width:0;font-size:13.5px;line-height:1.45;color:${C.MUT};white-space:normal"><b style="color:${C.INK};font-size:15px">Holiday app icon</b><br>${S.kit ? `Your home-screen icon is dressed for ${KITS[S.kit].name}.` : 'Your home-screen icon changes for holidays.'}</span></div>`,
    tog('Settings', 'Change the icon for holidays', '', 'kiticon'),
    row('Help', 'Show me around again', 'A quick tour of the app', undefined, 'id="b-tour"'),
  ]);
  const help = group('Help', [
    row('Phone', `Call ${cafe.name}`, '(619) 286-8434', undefined, 'id="ac-call"'),
    u ? row('Bag', 'A problem with an order', 'Wrong item, missing item, or a refund', undefined, 'id="ac-issue"') : '',
    row('Help', 'Questions', 'Points, pickup, delivery, allergies', undefined, 'id="ac-faq"'),
  ]);
  const legal = group('', [
    row('Doc', 'Terms', '', undefined, 'data-doc="Terms"'),
    row('Doc', 'Privacy', 'What we keep and why', undefined, 'data-doc="Privacy"'),
    u ? row('Out', 'Sign out', '', '', 'id="ac-out"') : '',
    u ? row('Trash', 'Delete my account', '', '', 'id="ac-del"', '#B42318') : '',
  ]);

  v.innerHTML = `<div class="scroll" style="position:absolute;inset:0;overflow-y:auto;padding-top:50px;padding-bottom:120px">${head}<div style="display:flex;flex-direction:column;gap:22px">${[top, orders, info, places, pay, where, notes, app, help, legal].filter(Boolean).join('')}<p style="margin:0 20px;font-size:11.5px;color:${C.MUT};text-align:center;white-space:normal">Concept demo · not the official Living Room app · version 0.9</p></div></div>`;
  wireAccount();
}

function wireAccount() {
  const on = (sel, f) => { const e = $(sel); if (e) e.onclick = f; };
  on('#ac-in', () => openLogin(() => go('account')));
  on('#ac-rw', () => go('rewards'));
  on('#ac-hist', () => openHistory());
  on('#ac-track', () => openStatus());
  on('#ac-last', () => orderAgain(pastOrders()[0]));
  on('#ac-cafe', () => go('map'));
  on('#ac-mode', () => { const P = acPrefs(), o = ['pickup', 'dine', 'delivery']; P.defMode = o[(o.indexOf(P.defMode) + 1) % 3]; store.set('acprefs', P); rAccount(); });
  on('#ac-addaddr', () => openDelivery(() => { go('account'); }));
  on('#ac-call', () => toast('Calling (619) 286-8434'));
  on('#ac-issue', () => acSheet('A problem with an order', `<p style="margin:0;font-size:14.5px;line-height:1.5">Tell us what went wrong with your last order and the café will make it right: a remake, a refund, or points back.</p><textarea id="ac-issue-t" rows="4" placeholder="What happened?" style="width:100%;border:0;border-radius:14px;background:${C.TINT};padding:12px;font:inherit;font-size:15px;resize:none"></textarea>`, 'Send to the café', () => { closeSheet(); toast('Sent. The café will text you back.'); }));
  on('#ac-faq', () => acSheet('Questions', [['How do points work?', '1 point for every $1, more at Brass and Gold Key. See the Rewards tab.'], ['How long does pickup take?', 'Usually 12–15 minutes. The app tells you when it’s ready.'], ['Do you have allergy info?', 'Each dish lists what’s in it. For a serious allergy, call the café before you order.'], ['Can I change an order?', 'Call the café right away. Once it’s being made, it can’t be changed in the app.']].map(([q, a]) => `<div style="display:flex;flex-direction:column;gap:3px"><b style="font-size:14.5px">${q}</b><span style="font-size:14px;line-height:1.45;color:${C.MUT}">${a}</span></div>`).join(''), 'Done', () => closeSheet()));
  $$('#v-account [data-doc]').forEach((b) => (b.onclick = () => toast(`${b.dataset.doc} opens on the café’s website`)));
  $$('#v-account [data-pay]').forEach((b) => (b.onclick = () => toast(b.dataset.pay === 'gift' ? 'Gift cards are added through our payment partner' : 'Cards are managed by our payment partner')));
  $$('#v-account [data-pref]').forEach((b) => (b.onclick = () => { const P = acPrefs(), k = b.dataset.pref; P[k] = !P[k]; store.set('acprefs', P); rAccount(); }));
  $$('#v-account [data-rmaddr]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const i = +b.dataset.rmaddr, a = S.user.addresses.splice(i, 1)[0]; store.set('user', S.user); rAccount(); toast('Address removed', () => { S.user.addresses.splice(i, 0, a); store.set('user', S.user); rAccount(); }); }));
  $$('#v-account [data-edit]').forEach((b) => (b.onclick = () => editInfo(b.dataset.edit)));
  on('#ac-out', () => acSheet('Sign out?', `<p style="margin:0;font-size:14.5px;line-height:1.5;color:${C.MUT}">Your points and orders stay safe. Sign back in with your phone number.</p>`, 'Sign out', () => { closeSheet(); S.user = null; store.set('user', null); S.bag = []; syncChrome(); rAccount(); toast('Signed out'); }));
  on('#ac-del', () => acSheet('Delete your account?', `<p style="margin:0;font-size:14.5px;line-height:1.5">This deletes your account, your <b>${S.user.points || 0} points</b>, your tier, saved addresses and order history. <b>It can’t be undone.</b></p>`, 'Delete my account', () => { const a = accounts(), ph = String(S.user.phone || '').replace(/\D/g, '').slice(-10); delete a[ph]; store.set('accounts', a); store.set('ptslog', []); store.set('orders', []); closeSheet(); S.user = null; store.set('user', null); rAccount(); toast('Your account was deleted'); }, '#B42318'));
  const bt = $('#b-tour'); if (bt) bt.onclick = () => { go('home'); setTimeout(startCoach, 350); };
}

function orderAgain(o) {
  let n = 0; o.lines.forEach((l) => { if (!MENU[l.id]) return; for (let i = 0; i < l.qty; i++) { toBag(l.id, 'again', l.ch); n++; } }); /* through the bag engine: sold-out items open their page instead */
  syncChrome(); toast(`${n} item${n === 1 ? '' : 's'} added to your bag`);
}

// ---------- order history: a list by month, then the receipt ----------
function openHistory(sel = null) {
  const navH = $('#tabs') && $('#tabs').style.display !== 'none' ? 83 : 0;
  let e = $('#oh');
  if (!e) {
    $('.screen').insertAdjacentHTML('beforeend', `<div id="oh" role="dialog" aria-label="Order history" style="position:absolute;left:0;right:0;top:0;bottom:${navH}px;z-index:57;background:${C.G};display:flex;flex-direction:column;transform:translateX(100%);transition:transform 340ms cubic-bezier(.32,.72,0,1)"><header style="flex:none;height:56px;margin-top:44px;padding:0 12px;display:flex;align-items:center;justify-content:space-between"><button class="press" id="oh-back" aria-label="Back" style="width:44px;height:44px;border-radius:22px;border:0;background:${C.SURF};box-shadow:${C.EL1};display:flex;align-items:center;justify-content:center">${icon('Back', 20, C.INK, 2.2)}</button><h1 id="oh-t" style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:24px">Order history</h1><span style="width:44px"></span></header><div id="oh-sc" class="scroll" style="flex:1;overflow-y:auto;padding:8px 20px 28px"></div></div>`);
    e = $('#oh'); requestAnimationFrame(() => { e.style.transform = 'translateX(0)'; }); syncChrome();
  }
  S.ohSel = sel; drawHistory(); $('#oh-sc').scrollTop = 0;
}
function closeHistory() { const e = $('#oh'); if (!e) return; S.ohF = null; e.id = 'oh-closing'; e.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); e.style.transform = 'translateX(100%)'; setTimeout(() => { e.remove(); syncChrome(); }, 360); }
function drawHistory() {
  const sc = $('#oh-sc'), L = pastOrders(), sel = S.ohSel;
  $('#oh-t').textContent = sel === null ? 'Order history' : 'Receipt';
  $('#oh-back').onclick = () => (sel === null ? closeHistory() : openHistory(null));
  const card = (inner, extra = '') => `<div style="background:${C.SURF};border-radius:18px;box-shadow:${C.EL1};padding:14px 16px;display:flex;flex-direction:column;gap:10px;${extra}">${inner}</div>`;
  const rowP = (a, b, strong) => `<div style="display:flex;justify-content:space-between;gap:12px;font-size:${strong ? 16 : 14}px;${strong ? 'font-weight:800' : ''}"><span style="white-space:normal">${a}</span><span style="flex:none;font-variant-numeric:tabular-nums">${b}</span></div>`;
  const pill = (o) => o.status === 'refunded' ? `<span style="flex:none;height:24px;padding:0 10px;border-radius:12px;background:#FDECEA;color:#B42318;font-size:12px;font-weight:700;display:inline-flex;align-items:center">Partly refunded</span>` : `<span style="flex:none;height:24px;padding:0 10px;border-radius:12px;background:#E6F2EA;color:#2E7D4F;font-size:12px;font-weight:700;display:inline-flex;align-items:center">${o.ful === 'delivery' ? 'Delivered' : o.ful === 'dine' ? 'Served' : 'Picked up'}</span>`;
  if (sel === null) {
    // find an order: search by item or order number, filter by how and where, sort by date. No totals: just the orders.
    const F = S.ohF = S.ohF || { q: '', ful: 'all', cafe: 'all', sort: 'new' };
    const cafes = [...new Set(L.map((o) => o.cafe))];
    const chipB = (attr, val, label, on) => `<button class="press" ${attr}="${val}" aria-pressed="${on}" style="flex:none;min-height:40px;padding:0 14px;border:0;border-radius:999px;background:${on ? C.INK : C.SURF};color:${on ? C.G : C.INK};box-shadow:${on ? 'none' : C.EL1};font-size:13.5px;font-weight:700;white-space:nowrap">${label}</button>`;
    sc.innerHTML = `<div style="display:flex;flex-direction:column;gap:14px">
      ${S.order ? `<button class="press" id="oh-live" style="border:0;border-radius:18px;background:${C.INK};color:${C.G};padding:14px 16px;display:flex;gap:12px;align-items:center;text-align:left">${icon('Clock', 22, C.G, 2)}<span style="flex:1;display:flex;flex-direction:column;gap:2px"><b style="font-size:15px">Order in progress</b><span style="font-size:13px;opacity:.8">#${S.order.no} · ${S.order.cafe}</span></span><b style="font-size:13.5px">Track</b></button>` : ''}
      <label style="display:flex;align-items:center;gap:10px;height:50px;border-radius:25px;background:${C.SURF};box-shadow:${C.EL1};padding:0 16px">${icon('Search', 19, C.MUT, 2)}<input id="oh-q" type="search" value="${F.q.replace(/"/g, '&quot;')}" placeholder="Search an item or order number" aria-label="Search your orders" style="flex:1;min-width:0;height:44px;border:0;background:none;font:inherit;font-size:15.5px;color:${C.INK};outline:none"></label>
      <div style="display:flex;gap:8px;overflow-x:auto;margin:0 -20px;padding:2px 20px 4px" class="scroll">${[['all', 'All'], ['pickup', 'Pickup'], ['dine', 'Dine in'], ['delivery', 'Delivery']].map(([k, l]) => chipB('data-ohful', k, l, F.ful === k)).join('')}${cafes.length > 1 ? `<span style="flex:none;width:1px;background:${C.LINE};margin:6px 2px"></span>${[['all', 'All cafés'], ...cafes.map((c) => [c, c])].map(([k, l]) => chipB('data-ohcafe', k, l, F.cafe === k)).join('')}` : ''}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span id="oh-n" style="font-size:13px;color:${C.MUT}"></span><button class="press" id="oh-sort" style="min-height:40px;border:0;background:none;color:${C.RED};font-size:13.5px;font-weight:700;display:flex;align-items:center;gap:6px;padding:0 4px">${aci('Sort', 16, C.RED, 2.2)}${F.sort === 'new' ? 'Newest first' : 'Oldest first'}</button></div>
      <div id="oh-list" style="display:flex;flex-direction:column;gap:20px"></div>
      <p style="margin:0;font-size:12.5px;line-height:1.45;color:${C.MUT};text-align:center;white-space:normal">Orders from the app and from the counter (when you give your phone number) show up here. DoorDash and Uber Eats orders don’t.</p></div>`;
    const list = () => {
      const q = F.q.trim().toLowerCase().replace(/^#/, '');
      let os = L.map((o, i) => [o, i]).filter(([o]) => (F.ful === 'all' || o.ful === F.ful) && (F.cafe === 'all' || o.cafe === F.cafe) && (!q || String(o.no).includes(q) || ohNames(o).toLowerCase().includes(q) || o.lines.some((l) => (l.summary || '').toLowerCase().includes(q))));
      os.sort((a, b) => (F.sort === 'new' ? b[0].at.localeCompare(a[0].at) : a[0].at.localeCompare(b[0].at)));
      $('#oh-n').textContent = `${os.length} order${os.length === 1 ? '' : 's'}`;
      const groups = {}; os.forEach(([o, i]) => { const k = new Date(o.at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); (groups[k] = groups[k] || []).push([o, i]); });
      $('#oh-list').innerHTML = os.length ? Object.entries(groups).map(([m, g]) => `<section style="display:flex;flex-direction:column;gap:8px"><h2 style="margin:0 4px;font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:${C.MUT}">${m}</h2><div style="background:${C.SURF};border-radius:18px;box-shadow:${C.EL1};overflow:hidden">${g.map(([o, i], k) => `${k ? `<div style="height:1px;background:${C.LINE};margin-left:66px"></div>` : ''}<button class="press" data-oh="${i}" style="width:100%;border:0;background:none;color:${C.INK};display:flex;gap:12px;align-items:center;padding:12px 14px;text-align:left">${photo('40px', 40, MENU[o.lines[0].id] ? MENU[o.lines[0].id].name : '', tone(MENU[o.lines[0].id] ? MENU[o.lines[0].id].cat : ''), 10, false)}<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:14.5px;font-weight:600;line-height:1.35;white-space:normal">${ohNames(o)}</span><span style="font-size:12.5px;color:${C.MUT};white-space:normal">${rwDate(o.at.slice(0, 10))} · ${FUL_NAME[o.ful] || 'Pickup'}${cafes.length > 1 ? ' · ' + o.cafe : ''}${o.status === 'refunded' ? ' · partly refunded' : ''}</span></span>${aci('Chev', 16, C.MUT, 2.2)}</button>`).join('')}</div></section>`).join('')
        : `<div style="display:flex;flex-direction:column;align-items:center;gap:10px;padding:28px 10px;text-align:center"><span style="font-size:15px;font-weight:700">No orders match</span><span style="font-size:13.5px;color:${C.MUT};white-space:normal">Try another item, or clear the search and filters.</span>${btn('Clear search', 'tint', 'm', '', 'id="oh-clear"')}</div>`;
      $$('#oh [data-oh]').forEach((b) => (b.onclick = () => openHistory(+b.dataset.oh)));
      const cl = $('#oh-clear'); if (cl) cl.onclick = () => { S.ohF = null; drawHistory(); };
    };
    list();
    $('#oh-q').oninput = (e) => { F.q = e.target.value; list(); };
    $$('#oh [data-ohful]').forEach((b) => (b.onclick = () => { F.ful = b.dataset.ohful; drawHistory(); }));
    $$('#oh [data-ohcafe]').forEach((b) => (b.onclick = () => { F.cafe = b.dataset.ohcafe; drawHistory(); }));
    $('#oh-sort').onclick = () => { F.sort = F.sort === 'new' ? 'old' : 'new'; drawHistory(); };
    const lv = $('#oh-live'); if (lv) lv.onclick = () => openStatus();
    return;
  }
  const o = L[sel], q = ohQuote(o), how = o.ful === 'dine' ? `Dine in · table ${o.table || '—'}` : o.ful === 'delivery' ? `Delivery to ${o.to || 'your address'}` : 'Pickup';
  sc.innerHTML = `<div style="display:flex;flex-direction:column;gap:14px">
    ${card(`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b style="font-family:Fraunces,Georgia,serif;font-size:22px;font-weight:600">Order #${o.no}</b>${pill(o)}</div><span style="font-size:14px;line-height:1.5;color:${C.MUT};white-space:normal">${ohWhen(o)}<br>${o.cafe}${o.cafe.includes('Living Room') ? '' : ' · Living Room Coffeehouse'}<br>${how}</span>`)}
    ${card(`<b style="font-size:15px">What you ordered</b>${o.lines.filter((l) => MENU[l.id]).map((l) => `<div style="display:flex;gap:12px;align-items:flex-start">${photo('44px', 44, MENU[l.id].name, tone(MENU[l.id].cat), 10, false)}<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:14.5px;font-weight:600;white-space:normal">${l.qty > 1 ? l.qty + ' × ' : ''}${MENU[l.id].name}</span>${l.summary ? `<span style="font-size:12.5px;color:${C.MUT};white-space:normal">${l.summary}</span>` : ''}</span><span style="flex:none;font-size:14px;font-variant-numeric:tabular-nums">${money((l.unit || MENU[l.id].price) * l.qty)}</span></div>`).join('')}`)}
    ${card(`${rowP('Subtotal', money(q.subtotal))}${q.discount ? rowP(q.reward ? `Reward · ${q.reward.label.toLowerCase().replace(' your order', '')}` : q.promo ? `Promo ${q.promo.code}` : 'Discount', '−' + money(q.discount)) : ''}${q.fee ? rowP('Delivery fee', money(q.fee)) : ''}${rowP('Tax', money(q.tax))}${q.tip ? rowP('Tip', money(q.tip)) : ''}<div style="height:1px;background:${C.LINE}"></div>${rowP('Total', money(q.total), true)}${rowP(`<span style="color:${C.MUT}">Paid with ${o.pay || 'Apple Pay'}</span>`, '')}${o.status === 'refunded' ? `<div style="display:flex;gap:10px;align-items:flex-start;background:#FDECEA;border-radius:12px;padding:10px 12px;font-size:13.5px;line-height:1.45;color:#7A1A12"><span style="white-space:normal"><b>Refunded ${money(o.refundAmt)}</b> for ${o.refund}. It goes back to ${o.pay || 'your card'} and can take 5–10 days to show.</span></div>` : ''}${q.earn ? `<span style="font-size:13.5px;font-weight:700;color:#2E7D4F">+${q.earn} points earned${q.reward ? ` · ${q.reward.points} used` : ''}</span>` : ''}`)}
    ${btn(`${aci('Refresh', 17, '#fff', 2.4)} Order this again`, 'filled', 'l', 'width:100%', 'id="oh-again"')}
    <div style="display:flex;gap:10px">${btn(`${aci('Mail', 17, C.PTI, 2)} Email receipt`, 'tint', 'm', 'flex:1', 'id="oh-mail"')}${btn(`${aci('Help', 17, C.PTI, 2)} Get help`, 'tint', 'm', 'flex:1', 'id="oh-help"')}</div>
    <span style="font-size:12.5px;line-height:1.45;color:${C.MUT};text-align:center;white-space:normal">Problems can be reported up to 7 days after an order.</span></div>`;
  $('#oh-again').onclick = () => { closeHistory(); orderAgain(o); };
  $('#oh-mail').onclick = () => toast(S.user && S.user.email ? `Receipt sent to ${S.user.email}` : 'Add an email in Account to get receipts');
  $('#oh-help').onclick = () => acSheet(`Help with order #${o.no}`, `<div style="display:flex;flex-wrap:wrap;gap:8px">${['Missing item', 'Wrong item', 'Not made right', 'Charged wrong', 'Something else'].map((t, k) => `<button class="press" data-why="${k}" aria-pressed="false" style="min-height:44px;padding:0 14px;border:0;border-radius:999px;background:${C.TINT};color:${C.INK};font-size:14px;font-weight:600">${t}</button>`).join('')}</div><textarea id="ac-issue-t" rows="3" placeholder="Tell us a little more (optional)" style="width:100%;border:0;border-radius:14px;background:${C.TINT};padding:12px;font:inherit;font-size:15px;resize:none"></textarea><span style="font-size:13px;line-height:1.45;color:${C.MUT}">The café will text you back, usually within the hour, with a remake, a refund or points back.</span>`, 'Send to the café', () => { if (!$('#sheet [data-why][aria-pressed="true"]')) { $('#ac-err').textContent = 'Pick what went wrong'; return; } closeSheet(); toast('Sent. The café will text you back.'); });
  setTimeout(() => $$('#sheet [data-why]').forEach((b) => (b.onclick = () => { $$('#sheet [data-why]').forEach((x) => { x.setAttribute('aria-pressed', 'false'); x.style.background = C.TINT; x.style.color = C.INK; }); b.setAttribute('aria-pressed', 'true'); b.style.background = C.INK; b.style.color = C.G; })), 0);
}

function acSheet(title, body, cta, act, ctaColor) {
  $('#sheet .sheet').innerHTML = `<span style="width:36px;height:5px;border-radius:3px;background:#D8CBB8;margin:0 auto"></span><div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h2 style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:600;font-size:24px">${title}</h2><button class="press" id="b-x" aria-label="Close" style="flex:none;width:44px;height:44px;border-radius:22px;border:0;background:${C.TINT};display:flex;align-items:center;justify-content:center">${icon('Close', 16, C.INK, 2.4)}</button></div><div style="display:flex;flex-direction:column;gap:14px">${body}</div><span id="ac-err" style="font-size:13px;color:#B42318"></span>${btn(cta, 'filled', 'l', `width:100%${ctaColor ? ';background:' + ctaColor : ''}`, 'id="ac-go"')}`;
  openSheet(); $('#b-x').onclick = () => closeSheet(); $('#ac-go').onclick = act;
}

function editInfo(k) {
  const u = S.user, f = (id, label, val, type = 'text', ph = '') => `<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:${C.MUT}">${label}<input id="${id}" type="${type}" value="${val || ''}" placeholder="${ph}" style="height:50px;border:0;border-radius:14px;background:${C.TINT};padding:0 14px;font:inherit;font-size:16px;color:${C.INK}"></label>`;
  const err = (t) => { $('#ac-err').textContent = t; };
  const done = (msg) => { store.set('user', u); const a = accounts(), ph = String(u.phone || '').replace(/\D/g, '').slice(-10); if (a[ph]) { Object.assign(a[ph], { name: u.name, last: u.last, email: u.email, bday: u.bday }); store.set('accounts', a); } closeSheet(); rAccount(); toast(msg); };
  if (k === 'name') acSheet('Your name', f('ac-f', 'First name', u.name) + f('ac-l', 'Last name', u.last), 'Save', () => { const a = $('#ac-f').value.trim(), b = $('#ac-l').value.trim(); if (!a) return err('Add your first name'); u.name = capName(a); u.last = capName(b); done('Name saved'); });
  if (k === 'email') acSheet('Your email', f('ac-e', 'Email', u.email, 'email', 'you@example.com') + `<span style="font-size:13px;line-height:1.45;color:${C.MUT}">We’ll send a code to confirm it. Leave it empty if you’d rather not get email.</span>`, 'Save', () => { const e = $('#ac-e').value.trim().toLowerCase(); if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return err('That email doesn’t look right'); const changed = e !== (u.email || ''); u.email = e; u.emailOk = e ? !changed && u.emailOk !== false : undefined; done(e && changed ? `We sent a code to ${e}` : 'Email saved'); });
  if (k === 'phone') acSheet('Change your phone', `<p style="margin:0;font-size:14.5px;line-height:1.5;color:${C.MUT}">Your phone number is how you sign in and how the register finds your points. To change it, we’ll text a code to the new number.</p>`, 'Change phone number', () => { closeSheet(); openLogin(() => go('account')); });
  if (k === 'bday') acSheet('Your birthday', f('ac-b', 'Month and day', '', 'text', 'MM/DD') + `<span style="font-size:13px;line-height:1.45;color:${C.MUT}">Just the month and day. You can set it once.</span>`, 'Save', () => { const m = $('#ac-b').value.trim().match(/^(\d{1,2})\/(\d{1,2})$/); if (!m || +m[1] < 1 || +m[1] > 12 || +m[2] < 1 || +m[2] > 31) return err('Use MM/DD, like 06/14'); u.bday = String(m[1]).padStart(2, '0') + '-' + String(m[2]).padStart(2, '0'); done('Birthday saved'); });
  if (k === 'bdayset') toast('Birthdays are set once. Ask the café if it’s wrong.');
}
// ---------- end account ----------
