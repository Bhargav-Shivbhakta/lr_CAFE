// ---------- sign in (screens) ----------
// Everyone signs in once they've picked a café and how they want it, so every order has a real person on
// file. Phone number → 6-digit code by text. Someone we know: "Welcome back, Bhargav" and in. Someone new:
// their details once (name, email for receipts, birthday for the treat), then in.
// Demo: no text is really sent; any 6 digits work. Accounts live in this browser (lr.accounts).
const fmtPhone = (d) => (d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d);
const accounts = () => store.get('accounts', { '6195550123': { name: 'Bhargav', last: 'Shivbhakta', email: 'bhargav@example.com', bday: '06-14', points: 72, tier: 'Regular', usualItemId: 'dirty-chai', usualChoices: { temp: 'Iced', milk: 'Oat milk' }, usualNote: 'Iced · oat milk', addresses: [], visits: {} } });
const capName = (v) => v.trim().replace(/\s+/g, ' ').replace(/(^|[\s'-])(\p{L})/gu, (m, a, c) => a + c.toUpperCase());
function openLogin(then) {
  S.login = { step: 'phone', phone: '', code: '', then, sentAt: 0, tried: false, f: { first: '', last: '', email: '', bday: '', texts: true, news: false, terms: false } };
  const old = $('#lg'); if (old) old.remove();
  $('.screen').insertAdjacentHTML('beforeend', `<div id="lg" role="dialog" aria-label="Sign in" style="position:absolute;inset:0;z-index:74;background:${C.G};display:flex;flex-direction:column">
    <header style="flex:none;height:56px;margin-top:44px;padding:0 12px;display:flex;align-items:center;justify-content:space-between"><button class="press" id="lg-back" aria-label="Back" style="width:44px;height:44px;border-radius:22px;border:0;background:${C.SURF};box-shadow:${C.EL1};display:flex;align-items:center;justify-content:center">${oi('back', 20, C.INK, 2.2)}</button><span style="width:44px"></span></header>
    <div id="lg-sc" class="scroll" style="flex:1;overflow-y:auto;padding:12px 24px 24px"></div>
    <div id="lg-bar" style="flex:none;padding:12px 24px 30px"></div></div>`);
  drawLogin();
}
function drawLogin() {
  const L = S.login, sc = $('#lg-sc'); if (!sc) return;
  // just the Living Room logo, on the same white card and warm glow as the opening screen
  const hero = `<div style="position:relative;margin:0 0 22px">
      <div aria-hidden="true" style="position:absolute;left:50%;top:50%;width:420px;height:420px;margin:-210px 0 0 -210px;border-radius:50%;background:radial-gradient(circle,rgba(242,201,140,.5) 0%,rgba(242,201,140,.18) 40%,rgba(246,240,230,0) 70%);pointer-events:none"></div>
      <div style="position:relative;height:178px;border-radius:28px;background:#FFFFFF;box-shadow:0 2px 6px rgba(43,29,22,.08),0 18px 44px rgba(43,29,22,.14);display:flex;align-items:center;justify-content:center">
        <img src="brand/logo-clear.png" alt="Living Room Coffeehouse" width="158" height="149"></div></div>`;
  const h = (t, sub, eb = 'Living Room Rewards') => `${hero}<div style="display:flex;flex-direction:column;align-items:center;text-align:center">${eyebrow(eb)}<h1 style="margin:6px 0 8px;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:32px;line-height:1.08;letter-spacing:-.6px">${t}</h1><p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:${C.MUT};max-width:320px">${sub}</p></div>`;
  const input = (id, label, val, attrs, err, extra = '') => `<label style="display:flex;flex-direction:column;gap:5px;margin-bottom:14px"><span style="font-size:13px;font-weight:700;color:${C.MUT}">${label}</span><input id="${id}" value="${String(val).replace(/"/g, '&quot;')}" ${attrs} style="${extra}height:52px;border-radius:14px;border:0;box-shadow:inset 0 0 0 ${err ? 2 : 1.5}px ${err ? STOP : C.LINE};background:${C.SURF};padding:0 16px;font:inherit;font-size:16px;color:${C.INK}">${err ? `<span role="alert" style="font-size:12.5px;color:${STOP}">${err}</span>` : ''}</label>`;
  const go = (label, id = 'lg-go') => `<button class="press" id="${id}" style="width:100%;height:56px;border-radius:999px;border:0;background:${C.RED};color:#fff;font-size:16px;font-weight:800">${label}</button>`;
  $('#lg-back').onclick = () => { if (L.step === 'phone') { $('#lg').remove(); return; } L.step = L.step === 'email' ? 'about' : 'phone'; L.tried = false; drawLogin(); };
  if (L.step === 'phone') {
    const d = L.phone.replace(/\D/g, ''), err = L.tried && d.length !== 10 ? 'Add your 10-digit mobile number' : '';
    const perk = (ic, t) => `<span style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px;border-radius:16px;background:${C.SURF};box-shadow:${C.EL1};font-size:12px;font-weight:700;line-height:1.25;text-align:center;white-space:normal">${icon(ic, 22, C.RED, 1.9)}${t}</span>`;
    sc.innerHTML = h('Sign in or join', 'Your number is your account. We’ll text you a code, and a heads-up when your order is ready.')
      + `<label style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px"><span style="font-size:13px;font-weight:700;color:${C.MUT}">Mobile number</span><span style="display:flex;align-items:center;height:58px;border-radius:999px;background:${C.SURF};box-shadow:inset 0 0 0 ${err ? 2 : 1.5}px ${err ? STOP : C.LINE};overflow:hidden"><span style="flex:none;height:100%;padding:0 14px 0 20px;display:flex;align-items:center;font-size:16px;font-weight:700;color:${C.INK};border-right:1.5px solid ${C.LINE}">+1</span><input id="lg-phone" value="${L.phone}" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(619) 555-0123" maxlength="14" aria-label="Mobile number" style="flex:1;min-width:0;height:100%;border:0;outline:none;background:none;padding:0 16px;font:inherit;font-size:17px;font-weight:600;letter-spacing:.3px;color:${C.INK}"></span>${err ? `<span role="alert" style="font-size:12.5px;color:${STOP}">${err}</span>` : ''}</label>
      <p style="margin:0 0 22px;font-size:12px;line-height:1.5;color:${C.MUT}">Message and data rates may apply. We never sell your number.</p>
      <div style="display:flex;gap:8px">${perk('Star', 'Points on every order')}${perk('Rewards', 'A treat on your birthday')}${perk('Bell', 'Texts when it’s ready')}</div>`;
    $('#lg-bar').innerHTML = go('Text me a code');
    const i = $('#lg-phone'); i.oninput = () => { const d = i.value.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10); i.value = d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d; L.phone = i.value; }; setTimeout(() => i.focus(), 50);
    $('#lg-go').onclick = () => { L.tried = true; const dd = L.phone.replace(/\D/g, ''); if (dd.length !== 10) return drawLogin(); L.phone = dd; L.step = 'code'; L.tried = false; L.code = ''; L.sentAt = Date.now(); drawLogin(); };
    return;
  }
  if (L.step === 'code') {
    const left = Math.max(0, 30 - Math.floor((Date.now() - L.sentAt) / 1000)), err = L.tried ? (L.code.length !== 6 ? 'Type all 6 digits' : 'That code didn’t work. Check the text and try again.') : '';
    const box = (k) => `<span aria-hidden="true" data-cbox="${k}" style="flex:1;height:60px;border-radius:16px;background:${C.SURF};box-shadow:inset 0 0 0 ${err ? 2 : 1.5}px ${err ? STOP : C.LINE};display:flex;align-items:center;justify-content:center;font-family:Fraunces,Georgia,serif;font-size:28px;font-weight:600;color:${C.INK}">${L.code[k] || ''}</span>`;
    sc.innerHTML = h('Enter your code', `We texted a 6-digit code to <b style="color:${C.INK}">${fmtPhone(L.phone)}</b>.`, 'Almost there')
      + `<label style="position:relative;display:block;margin-bottom:8px"><span style="display:flex;gap:8px">${[0, 1, 2, 3, 4, 5].map(box).join('')}</span><input id="lg-code" value="${L.code}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="6-digit code" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;font-size:16px;caret-color:transparent"></label>${err ? `<span role="alert" style="display:block;margin-bottom:6px;font-size:12.5px;color:${STOP}">${err}</span>` : ''}`
      + `<div style="display:flex;justify-content:space-between;align-items:center"><button class="press" id="lg-resend" ${left ? 'disabled' : ''} style="min-height:44px;border:0;background:none;padding:0;font-size:14px;font-weight:700;color:${left ? C.MUT : C.RED}">${left ? `Send again in ${left}s` : 'Send a new code'}</button><button class="press" id="lg-change" style="min-height:44px;border:0;background:none;padding:0;font-size:14px;font-weight:700;color:${C.RED}">Change number</button></div>
      <p style="margin:12px 0 0;font-size:12.5px;color:${C.MUT}">Demo: no text is sent. Any 6 digits work.</p>`;
    $('#lg-bar').innerHTML = go('Continue');
    const i = $('#lg-code'); setTimeout(() => i.focus(), 50);
    const submit = () => { L.code = i.value.replace(/\D/g, ''); L.tried = true; if (L.code.length !== 6 || L.code === '000000') return drawLogin(); const known = accounts()[L.phone]; if (known) return finishLogin(known, false); L.step = 'about'; L.tried = false; drawLogin(); };
    const paintBoxes = () => $$('#lg [data-cbox]').forEach((b) => { const k = +b.dataset.cbox; b.textContent = L.code[k] || ''; b.style.boxShadow = `inset 0 0 0 ${k === L.code.length ? 2.5 : 1.5}px ${k === L.code.length ? C.RED : C.LINE}`; });
    i.oninput = () => { i.value = i.value.replace(/\D/g, '').slice(0, 6); L.code = i.value; paintBoxes(); if (L.code.length === 6) submit(); }; paintBoxes();
    $('#lg-go').onclick = submit;
    $('#lg-change').onclick = () => { L.step = 'phone'; drawLogin(); };
    const rs = $('#lg-resend'); rs.onclick = () => { L.sentAt = Date.now(); toast(`New code sent to ${fmtPhone(L.phone)}`); drawLogin(); };
    const tickDown = () => { if (!(S.login && S.login.step === 'code' && $('#lg-resend'))) return; const b = $('#lg-resend'), l2 = Math.max(0, 30 - Math.floor((Date.now() - L.sentAt) / 1000)); b.textContent = l2 ? `Send again in ${l2}s` : 'Send a new code'; b.disabled = !!l2; b.style.color = l2 ? C.MUT : C.RED; if (l2) L.tick = setTimeout(tickDown, 1000); };
    if (left) { clearTimeout(L.tick); L.tick = setTimeout(tickDown, 1000); }
    return;
  }
  if (L.step === 'email') {
    const err = L.tried ? (L.code.length !== 6 ? 'Type all 6 digits' : 'That code didn’t work. Check your email and try again.') : '';
    const box = (k) => `<span aria-hidden="true" data-cbox="${k}" style="flex:1;height:60px;border-radius:16px;background:${C.SURF};box-shadow:inset 0 0 0 ${err ? 2 : 1.5}px ${err ? STOP : C.LINE};display:flex;align-items:center;justify-content:center;font-family:Fraunces,Georgia,serif;font-size:28px;font-weight:600;color:${C.INK}">${L.code[k] || ''}</span>`;
    sc.innerHTML = h('Check your email', `We sent a 6-digit code to <b style="color:${C.INK}">${L.pending.email}</b> so your receipts reach you.`, 'One more step')
      + `<label style="position:relative;display:block;margin-bottom:8px"><span style="display:flex;gap:8px">${[0, 1, 2, 3, 4, 5].map(box).join('')}</span><input id="lg-ecode" value="${L.code}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="6-digit code from your email" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;font-size:16px;caret-color:transparent"></label>${err ? `<span role="alert" style="display:block;margin-bottom:6px;font-size:12.5px;color:${STOP}">${err}</span>` : ''}
      <div style="display:flex;justify-content:space-between;align-items:center"><button class="press" id="lg-eagain" style="min-height:44px;border:0;background:none;padding:0;font-size:14px;font-weight:700;color:${C.RED}">Send a new code</button><button class="press" id="lg-eskip" style="min-height:44px;border:0;background:none;padding:0;font-size:14px;font-weight:700;color:${C.MUT}">Skip email for now</button></div>
      <p style="margin:12px 0 0;font-size:12.5px;color:${C.MUT}">Demo: no email is sent. Any 6 digits work.</p>`;
    $('#lg-bar').innerHTML = go('Confirm email');
    const i = $('#lg-ecode'); setTimeout(() => i.focus(), 50);
    const paint = () => $$('#lg [data-cbox]').forEach((b) => { const k = +b.dataset.cbox; b.textContent = L.code[k] || ''; b.style.boxShadow = `inset 0 0 0 ${k === L.code.length ? 2.5 : 1.5}px ${k === L.code.length ? C.RED : C.LINE}`; });
    const submit = () => { L.tried = true; if (L.code.length !== 6 || L.code === '000000') return drawLogin(); finishLogin({ ...L.pending, emailOk: true }, true); };
    i.oninput = () => { i.value = i.value.replace(/\D/g, '').slice(0, 6); L.code = i.value; paint(); if (L.code.length === 6) submit(); }; paint();
    $('#lg-go').onclick = submit;
    $('#lg-eagain').onclick = () => { toast(`New code sent to ${L.pending.email}`); };
    $('#lg-eskip').onclick = () => finishLogin({ ...L.pending, email: '', emailOk: false }, true);
    return;
  }
  // new: their details, once
  const f = L.f, needNow = () => { const isName = (v) => /^\p{L}[\p{L}' -]*\p{L}$/u.test(v.trim()); return { first: !isName(f.first) && 'Add your first name (2 letters or more)', last: !isName(f.last) && 'Add your last name (2 letters or more)', email: f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(f.email.trim()) && 'That email doesn’t look right. Fix it, or leave it empty', bday: !/^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])$/.test(f.bday.trim()) && 'Add your birthday as MM/DD', terms: !f.terms && 'Please agree to continue' }; }, isName = (v) => /^\p{L}[\p{L}' -]*\p{L}$/u.test(v.trim()), need = { first: !isName(f.first) && 'Add your first name (2 letters or more)', last: !isName(f.last) && 'Add your last name (2 letters or more)', email: f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(f.email.trim()) && 'That email doesn’t look right. Fix it, or leave it empty', bday: !/^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])$/.test(f.bday.trim()) && 'Add your birthday as MM/DD', terms: !f.terms && 'Please agree to continue' };
  const e = (k) => (L.tried ? need[k] : '');
  const tick = (k, label, sub) => `<button class="press" data-lgt="${k}" role="checkbox" aria-checked="${f[k]}" style="display:flex;gap:12px;align-items:flex-start;min-height:48px;border:0;background:none;padding:6px 0;text-align:left;white-space:normal;width:100%"><span aria-hidden="true" style="flex:none;width:24px;height:24px;border-radius:7px;margin-top:1px;background:${f[k] ? C.RED : 'transparent'};box-shadow:${f[k] ? 'none' : `inset 0 0 0 2px ${e(k) ? STOP : C.LINE}`};display:flex;align-items:center;justify-content:center">${f[k] ? oi('check', 15, '#fff', 3) : ''}</span><span style="display:flex;flex-direction:column;gap:2px"><b style="font-size:14.5px;font-weight:600">${label}</b>${sub ? `<span style="font-size:12.5px;color:${C.MUT}">${sub}</span>` : ''}</span></button>`;
  sc.innerHTML = h('Nice to meet you', 'Just once. This is how we know who to call at the counter, where to send receipts, and when to bring your birthday treat.', 'New here')
    + input('lg-first', 'First name', f.first, 'autocomplete="given-name" maxlength="24"', e('first')) + input('lg-last', 'Last name', f.last, 'autocomplete="family-name" maxlength="30"', e('last'))
    + input('lg-email', 'Email for receipts (optional)', f.email, 'type="email" inputmode="email" autocomplete="email" placeholder="you@example.com"', e('email')) + input('lg-bday', 'Birthday (month and day)', f.bday, 'inputmode="numeric" placeholder="MM/DD" maxlength="5"', e('bday'))
    + tick('texts', 'Text me when my order is ready') + tick('news', 'Send me offers and news', 'A few a month. Stop anytime.') + tick('terms', 'I agree to the Terms, Privacy Policy and House Key Rewards terms (including the Notice of Financial Incentive)')
    + (e('terms') ? `<span role="alert" style="font-size:12.5px;color:${STOP}">${e('terms')}</span>` : '');
  $('#lg-bar').innerHTML = go('Create my account');
  [['lg-first', 'first'], ['lg-last', 'last'], ['lg-email', 'email'], ['lg-bday', 'bday']].forEach(([id, k]) => { const i = $('#' + id); i.oninput = () => { if (k === 'bday') { const dd = i.value.replace(/\D/g, '').slice(0, 4); i.value = dd.length > 2 ? dd.slice(0, 2) + '/' + dd.slice(2) : dd; } f[k] = i.value; }; });
  $$('#lg [data-lgt]').forEach((b) => (b.onclick = () => { f[b.dataset.lgt] = !f[b.dataset.lgt]; drawLogin(); }));
  $('#lg-go').onclick = () => { L.tried = true; const miss = Object.entries(needNow()).find(([, v]) => v); if (miss) { drawLogin(); const el = $('#lg-' + miss[0]) || $(`#lg [data-lgt="${miss[0]}"]`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const u = { name: capName(f.first), last: capName(f.last), email: f.email.trim().toLowerCase(), bday: f.bday.replace('/', '-'), texts: f.texts, news: f.news, points: 25, tier: 'Member', addresses: [], visits: {} }; store.set('ptslog', [{ d: new Date().toISOString().slice(0, 10), t: 'Joined House Key Rewards', p: 25 }]);
    if (u.email) { L.pending = u; L.step = 'email'; L.code = ''; L.tried = false; L.sentAt = Date.now(); return drawLogin(); }
    finishLogin(u, true); };
}
function finishLogin(u, isNew) {
  const L = S.login; u = { ...u, phone: L.phone };
  const all = accounts(); all[L.phone] = u; store.set('accounts', all);
  S.user = u; store.set('user', u); store.set('as', 'member');
  const m = document.createElement('div'); m.id = 'lg-hi'; m.setAttribute('role', 'status');
  m.style.cssText = `position:absolute;inset:0;z-index:76;background:${C.INK};color:#FFF8EE;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:40px`;
  m.innerHTML = `<span style="width:150px;height:150px;border-radius:75px;background:#F6F0E6;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.3)"><img src="brand/logo-clear.png" alt="" width="104" height="98"></span><h2 style="margin:6px 0 0;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:32px">${isNew ? 'Welcome' : 'Welcome back'}, ${u.name}</h2><p style="margin:0;font-size:15px;opacity:.8">${isNew ? 'You’ve got 25 points. That’s halfway to your first reward.' : `${u.points || 0} points on your card`}</p>`;
  $('.screen').appendChild(m); const lg = $('#lg'); if (lg) lg.remove();
  const then = L.then; S.login = null;
  setTimeout(() => { m.animate ? m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }) : null; setTimeout(() => { m.remove(); if (then) then(); }, 300); }, 1600);
}
// ---------- end sign in ----------
