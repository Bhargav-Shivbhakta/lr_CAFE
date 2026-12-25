// ---------- delivery address and dine in (screens) ----------
// Delivery: a full page above the bottom bar. Saved addresses first (members), then "use my location" or
// typing it, with everything a driver needs: street, ZIP, apartment / room, building, gate code, what kind
// of place, how to hand it over, directions, and a phone number. Members can save it to their account.
// The delivery engine decides what's missing and whether it's in range; this screen only shows it.
// Dine in: choosing it switches right away. The table number and the "are you at the café" check
// happen on the checkout page, just before paying.
/*DELIVERY_ENGINE*/
const blankAddr = () => ({ street: '', zip: '', unit: '', building: '', gate: '', kind: 'House', drop: 'hand', notes: '', none: {}, phone: S.user && S.user.phone ? fmtPhone(S.user.phone) : '', label: 'Home' });
function chooseDine() {
  S.table = null; setFul('dine');
  toast(`Dine in at ${cafeOf().name}. We’ll ask for your table number at checkout.`);
}
function openDelivery(after) {
  S.afterDel = after || null;
  const saved = (S.user && S.user.addresses) || [];
  S.dv = { mode: !S.user ? 'signin' : saved.length ? 'list' : 'form', a: S.addr && S.addr.street ? { ...blankAddr(), ...S.addr } : blankAddr(), save: !!S.user, tried: false, found: '' };
  const navH = $('#tabs') && $('#tabs').style.display !== 'none' ? 83 : 0;
  closeSheet(); const old = $('#dv'); if (old) old.remove();
  $('.screen').insertAdjacentHTML('beforeend', `<div id="dv" role="dialog" aria-label="Delivery address" style="position:absolute;left:0;right:0;top:0;bottom:${navH}px;z-index:61;background:${C.G};display:flex;flex-direction:column;transform:translateY(100%);transition:transform 360ms cubic-bezier(.32,.72,0,1)">
    <header style="flex:none;height:56px;margin-top:44px;padding:0 12px;display:flex;align-items:center;justify-content:space-between"><span style="width:44px"></span><h1 style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:24px">Delivery</h1><button class="press" id="dv-x" aria-label="Close" style="width:44px;height:44px;border-radius:22px;border:0;background:${C.SURF};box-shadow:${C.EL1};display:flex;align-items:center;justify-content:center">${oi('x', 18, C.INK, 2.4)}</button></header>
    <div id="dv-sc" class="scroll" style="flex:1;overflow-y:auto;padding:6px 20px 24px"></div>
    <div id="dv-bar" style="flex:none;padding:12px 20px ${navH ? 12 : 26}px;background:${C.G};box-shadow:0 -8px 16px -12px rgba(43,29,22,.3)"></div></div>`);
  requestAnimationFrame(() => { const e = $('#dv'); if (e) e.style.transform = 'translateY(0)'; });
  $('#dv-x').onclick = closeDelivery;
  drawDelivery();
}
function closeDelivery() { const e = $('#dv'); if (!e) return; e.id = 'dv-closing'; e.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); e.style.transform = 'translateY(100%)'; setTimeout(() => e.remove(), 360); }
function drawDelivery() {
  const sc = $('#dv-sc'); if (!sc) return; const d = S.dv, a = d.a, c = cafeOf(), saved = (S.user && S.user.addresses) || [];
  const probs = Delivery.check(a, c.ll, DELIVERY_MI), err = (f) => (d.tried ? probs.find((p) => p.field === f) : null);
  const info = coCard(`<div style="display:flex;justify-content:space-between;font-size:14px"><span>From ${c.name}</span><b>25–35 min</b></div><div style="display:flex;justify-content:space-between;font-size:14px"><span>Delivery fee</span><b>${money(D.cafe.checkout.deliveryFee)}</b></div><span style="font-size:12.5px;line-height:1.45;color:${C.MUT}">Delivered by a DoorDash driver. You’ll see them on a map after you order. We deliver up to ${DELIVERY_MI} miles from the café.</span>`, `background:${C.TINT};box-shadow:none`);
  if (d.mode === 'signin') {
    sc.innerHTML = `<div style="display:flex;flex-direction:column;gap:14px;padding-top:8px">${coCard(`<h2 style="margin:0;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:24px;line-height:1.2">Sign in to order delivery</h2>
      <p style="margin:0;font-size:14.5px;line-height:1.5;color:${C.MUT}">The driver needs your name and a number to reach you, and we keep your address safe for next time. If anything goes wrong with a delivery, your account is how we make it right.</p>
      <ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7"><li>Saved addresses, one tap next time</li><li>Points on every order</li><li>Track the driver on a map</li></ul>`)}
      ${btn('Sign in', 'filled', 'l', 'width:100%', 'id="dv-in"')}${btn('Create a free account', 'light', 'l', `width:100%;box-shadow:inset 0 0 0 1.5px ${C.LINE}`, 'id="dv-join"')}
      <button class="press" id="dv-pick" style="min-height:48px;border:0;background:none;color:${C.RED};font-size:14.5px;font-weight:700">Order for pickup instead</button>${info}</div>`;
    $('#dv-bar').innerHTML = '';
    const signIn = () => { const after = S.afterDel; closeDelivery(); setTimeout(() => openLogin(() => openDelivery(after)), 200); };
    $('#dv-in').onclick = () => signIn(false); $('#dv-join').onclick = () => signIn(true);
    $('#dv-pick').onclick = () => { closeDelivery(); setFul('pickup'); };
    return;
  }
  if (d.mode === 'list') {
    sc.innerHTML = `<div style="display:flex;flex-direction:column;gap:12px"><h2 style="margin:0;font-size:15.5px;font-weight:700">Your saved addresses</h2>
      ${saved.map((s, i) => `<div style="display:flex;gap:12px;align-items:center;background:${C.SURF};border-radius:16px;box-shadow:${C.EL1};padding:12px 14px"><button class="press" data-dpick="${i}" style="flex:1;min-width:0;border:0;background:none;padding:0;text-align:left;display:flex;flex-direction:column;gap:2px;white-space:normal;min-height:44px;justify-content:center"><b style="font-size:15px">${s.label || 'Saved'}</b><span style="font-size:13px;color:${C.MUT}">${Delivery.short(s)} · ${s.zip}</span><span style="font-size:12.5px;color:${C.MUT}">${Delivery.dropName(s.drop)}${s.notes ? ' · ' + s.notes.slice(0, 40) : ''}</span></button><button class="press" data-dedit="${i}" style="flex:none;min-height:44px;padding:0 6px;border:0;background:none;color:${C.RED};font-size:13.5px;font-weight:700">Edit</button></div>`).join('')}
      <button class="press" id="dv-new" style="min-height:52px;border-radius:16px;border:2px dashed ${C.LINE};background:none;font-size:15px;font-weight:700;color:${C.INK}">+ Add a new address</button>${info}</div>`;
    $('#dv-bar').innerHTML = `<p style="margin:0;font-size:12.5px;color:${C.MUT};text-align:center">Tap an address to deliver there.</p>`;
    $$('#dv [data-dpick]').forEach((b) => (b.onclick = () => useAddress(saved[+b.dataset.dpick])));
    $$('#dv [data-dedit]').forEach((b) => (b.onclick = () => { d.a = { ...blankAddr(), ...saved[+b.dataset.dedit] }; d.editing = +b.dataset.dedit; d.mode = 'form'; drawDelivery(); }));
    $('#dv-new').onclick = () => { d.a = blankAddr(); d.editing = null; d.mode = 'form'; drawDelivery(); };
    return;
  }
  const fld = (k, label, attrs = '', hint = '', noneLabel = '') => { const e = err(k), off = !!(a.none || {})[k] && !String(a[k] || '').trim();
    return `<div style="display:flex;flex-direction:column;gap:4px"><label style="display:flex;flex-direction:column;gap:4px"><span style="font-size:12.5px;font-weight:700;color:${C.MUT}">${label}</span><input data-dv="${k}" value="${String(a[k] || '').replace(/"/g, '&quot;')}" ${off ? `placeholder="${noneLabel}"` : attrs} style="height:48px;border-radius:12px;border:0;box-shadow:inset 0 0 0 ${e ? 2 : 1.5}px ${e ? STOP : C.LINE};background:${off ? C.TINT : C.SURF};padding:0 14px;font:inherit;font-size:15px;color:${C.INK}"></label>
      ${noneLabel ? `<button class="press" data-dnone="${k}" aria-pressed="${off}" style="align-self:flex-start;min-height:36px;padding:0 12px;border-radius:999px;border:0;background:${off ? C.INK : C.TINT};color:${off ? C.G : C.INK};font-size:13px;font-weight:700">${off ? '✓ ' : ''}${noneLabel}</button>` : ''}
      ${e ? `<span role="alert" style="font-size:12.5px;color:${STOP}">${e.text}</span>` : hint ? `<span style="font-size:12px;color:${C.MUT}">${hint}</span>` : ''}</div>`; };
  const kindChip = (k) => `<button class="press" data-dkind="${k}" aria-pressed="${a.kind === k}" style="flex:1 1 auto;min-height:44px;padding:0 14px;border-radius:14px;border:0;background:${a.kind === k ? C.INK : C.TINT};color:${a.kind === k ? C.G : C.INK};font-size:14px;font-weight:700;white-space:nowrap">${k}</button>`;
  const must = a.kind === 'Apartment' || a.kind === 'Dorm';
  const unitLabel = a.kind === 'Dorm' ? 'Room number' : a.kind === 'Office' ? 'Suite or floor' : a.kind === 'Apartment' ? 'Apartment number' : 'Apartment, suite or unit';
  const bldLabel = a.kind === 'Dorm' ? 'Residence hall' : a.kind === 'Office' ? 'Company or building name' : 'Building or complex name';
  sc.innerHTML = `<div style="display:flex;flex-direction:column;gap:14px">
    ${saved.length ? `<button class="press" id="dv-back" style="align-self:flex-start;min-height:40px;border:0;background:none;padding:0;color:${C.RED};font-size:14px;font-weight:700">‹ Saved addresses</button>` : ''}
    <button class="press" id="dv-loc" style="min-height:52px;border-radius:16px;border:0;background:${C.SURF};box-shadow:${C.EL1};display:flex;align-items:center;justify-content:center;gap:8px;font-size:15px;font-weight:700;color:${C.INK}">${icon('Location', 18, C.RED, 2)}Use my current location</button>
    ${d.found ? `<span role="status" style="font-size:13px;color:#2E7D4F;font-weight:600;text-align:center;margin-top:-4px">${d.found}</span>` : ''}
    ${coCard(`${coH('Address')}${fld('street', 'Street address', 'autocomplete="address-line1" placeholder="5500 Campanile Dr"')}${fld('zip', 'ZIP code', 'inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="92182"')}
      <div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12.5px;font-weight:700;color:${C.MUT}">What kind of place?</span><div style="display:flex;gap:6px;flex-wrap:wrap">${Delivery.KINDS.map(kindChip).join('')}</div></div>
      <p style="margin:0;font-size:12.5px;line-height:1.45;color:${C.MUT}">Please answer each one. If it doesn’t apply, tap the button under it so the driver knows there’s nothing to look for.</p>
      ${fld('unit', unitLabel, 'autocomplete="address-line2"', '', must ? '' : 'No unit')}${fld('building', bldLabel, '', '', a.kind === 'Dorm' ? '' : 'No building name')}${fld('gate', 'Gate, door or building code', 'autocomplete="off"', 'Only the driver sees this.', 'No code')}`)}
    ${coCard(`${coH('Hand-off')}<div style="display:flex;gap:6px">${Delivery.DROPS.map(([k, l]) => chip(a.drop === k, l, `data-ddrop="${k}"`)).join('')}</div>
      <label style="display:flex;flex-direction:column;gap:4px"><span style="font-size:12.5px;font-weight:700;color:${C.MUT}">Directions for the driver</span><textarea data-dv="notes" rows="3" maxlength="200" placeholder="${(a.none || {}).notes ? 'Nothing to add' : 'Where to park, which entrance, what the door looks like'}" style="border-radius:12px;border:0;box-shadow:inset 0 0 0 ${err('notes') ? 2 : 1.5}px ${err('notes') ? STOP : C.LINE};background:${(a.none || {}).notes && !a.notes ? C.TINT : C.SURF};padding:10px 14px;font:inherit;font-size:15px;color:${C.INK};resize:none">${a.notes || ''}</textarea></label>
      <button class="press" data-dnone="notes" aria-pressed="${!!(a.none || {}).notes}" style="align-self:flex-start;min-height:36px;padding:0 12px;border-radius:999px;border:0;background:${(a.none || {}).notes ? C.INK : C.TINT};color:${(a.none || {}).notes ? C.G : C.INK};font-size:13px;font-weight:700">${(a.none || {}).notes ? '✓ ' : ''}Nothing to add</button>
      ${err('notes') ? `<span role="alert" style="font-size:12.5px;color:${STOP}">${err('notes').text}</span>` : ''}
      ${fld('phone', 'Phone number for the driver', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="(619) 555-0123"', 'They’ll text or call if they can’t find you.')}`)}
    ${S.user ? coCard(`<button class="press" id="dv-save" role="switch" aria-checked="${d.save}" style="color:${C.INK};display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:48px;border:0;background:none;padding:0;text-align:left;white-space:normal"><span style="display:flex;flex-direction:column;gap:2px"><b style="font-size:14.5px">Save to my account</b><span style="font-size:12.5px;color:${C.MUT}">Pick it next time in one tap.</span></span><span aria-hidden="true" style="flex:none;width:50px;height:30px;border-radius:15px;background:${d.save ? C.RED : C.LINE};position:relative"><span style="position:absolute;top:3px;left:${d.save ? 23 : 3}px;width:24px;height:24px;border-radius:12px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)"></span></span></button>
      ${d.save ? `<div style="display:flex;gap:6px">${['Home', 'Work', 'Dorm', 'Other'].map((l) => chip(a.label === l, l, `data-dlabel="${l}"`)).join('')}</div>` : ''}`)
      : `<p style="margin:0;font-size:13px;color:${C.MUT};text-align:center">Join Living Room Rewards to save addresses to your account.</p>`}
    ${info}</div>`;
  $('#dv-bar').innerHTML = `<button class="press" id="dv-go" style="width:100%;height:56px;border-radius:999px;border:0;background:${C.RED};color:#fff;font-size:16px;font-weight:800">Deliver here</button>`;
  const back = $('#dv-back'); if (back) back.onclick = () => { d.mode = 'list'; drawDelivery(); };
  $$('#dv [data-dv]').forEach((e) => (e.oninput = () => { a[e.dataset.dv] = e.value; if (e.value.trim() && (a.none || {})[e.dataset.dv]) { a.none[e.dataset.dv] = false; const nb = $(`#dv [data-dnone="${e.dataset.dv}"]`); if (nb) { nb.setAttribute('aria-pressed', 'false'); nb.style.background = C.TINT; nb.style.color = C.INK; nb.textContent = nb.textContent.replace('✓ ', ''); } } }));
  $$('#dv [data-dnone]').forEach((b) => (b.onclick = () => { const k = b.dataset.dnone; a.none = a.none || {}; a.none[k] = !a.none[k]; if (a.none[k]) a[k] = ''; drawDelivery(); }));
  $$('#dv [data-dkind]').forEach((b) => (b.onclick = () => { a.kind = b.dataset.dkind; if (a.kind === 'Dorm') a.label = 'Dorm'; drawDelivery(); }));
  $$('#dv [data-ddrop]').forEach((b) => (b.onclick = () => { a.drop = b.dataset.ddrop; drawDelivery(); }));
  $$('#dv [data-dlabel]').forEach((b) => (b.onclick = () => { a.label = b.dataset.dlabel; drawDelivery(); }));
  const sv = $('#dv-save'); if (sv) sv.onclick = () => { d.save = !d.save; drawDelivery(); };
  $('#dv-loc').onclick = () => { const b = $('#dv-loc'); b.textContent = 'Finding you…';
    locate((r) => { if (r.err) { d.found = ''; b.textContent = 'Location is off. Type the address below.'; return; }
      // nearest ZIP; the real app turns the exact spot into a street address with a maps service
      const z = Object.entries(Delivery.ZIPS).map(([k, ll]) => [k, Delivery.miles(ll, r.you)]).sort((x, y) => x[1] - y[1])[0];
      a.zip = z[0]; if (!a.street && Delivery.miles(r.you, [32.7757, -117.0719]) < 0.6) { a.street = '5500 Campanile Dr'; a.kind = 'Dorm'; a.label = 'Dorm'; }
      d.found = a.street ? 'Found you. Check the street and add your room or apartment.' : 'Found your area. Type your street so the driver gets it exactly right.'; drawDelivery(); }); };
  $('#dv-go').onclick = () => {
    d.tried = true; const p = Delivery.check(a, c.ll, DELIVERY_MI);
    if (p.length) { drawDelivery(); const f = $(`#dv [data-dv="${p[0].field}"]`); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); f.focus({ preventScroll: true }); } return; }
    if (S.user && d.save) { const list = (S.user.addresses ||= []); const item = { ...a }; if (d.editing != null) list[d.editing] = item; else if (!list.some((x) => x.street === a.street && x.unit === a.unit)) list.unshift(item); if (a.phone) S.user.phone = a.phone; store.set('user', S.user); }
    useAddress(a);
  };
}
function useAddress(a) {
  S.addr = { ...a, full: `${Delivery.short(a)}, San Diego, CA ${a.zip}`, short: Delivery.short(a).split(',').slice(0, 2).join(','), note: a.notes };
  closeDelivery(); const after = S.afterDel; S.afterDel = null; if (after) S.afterFul = after;
  setFul('delivery'); toast(`Delivering to ${Delivery.short(a).split(',')[0]}`);
}
// ---------- end delivery ----------
