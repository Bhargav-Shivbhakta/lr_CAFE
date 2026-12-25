// GENERATED from engine/delivery-engine.js by engine/build-modules.mjs. Do not edit here: edit engine/delivery-engine.js and run it again.
// ---------- the delivery engine ----------
// Pure functions: what an address needs so a driver can find it, and whether it's close enough.
// The real app geocodes the street with a maps service and asks DoorDash Drive for a quote; this
// engine keeps the same rules so the screens never decide them on their own.
const Delivery = (() => {
  // rough centres of nearby ZIP codes (the real app looks up the exact street)
  const ZIPS = { '92115': [32.762, -117.07], '92182': [32.775, -117.071], '92120': [32.792, -117.072], '92116': [32.765, -117.12], '92105': [32.739, -117.091],
    '92119': [32.804, -117.03], '91942': [32.777, -117.022], '91941': [32.759, -116.996], '92104': [32.741, -117.129], '92108': [32.775, -117.142], '92103': [32.749, -117.167],
    '92101': [32.719, -117.163], '92102': [32.715, -117.123], '92113': [32.697, -117.115], '92114': [32.708, -117.051], '92124': [32.828, -117.093], '92123': [32.807, -117.136],
    '92111': [32.806, -117.169], '92117': [32.825, -117.2], '92109': [32.792, -117.232], '92110': [32.766, -117.203], '92037': [32.84, -117.27], '92122': [32.857, -117.209], '92071': [32.851, -116.99] };
  const KINDS = ['House', 'Apartment', 'Dorm', 'Office', 'Other'];
  const DROPS = [['hand', 'Hand it to me'], ['door', 'Leave it at my door'], ['outside', 'Meet me outside']];
  const miles = (a, b) => { const r = (x) => (x * Math.PI) / 180, dl = r(b[0] - a[0]), dn = r(b[1] - a[1]); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dn / 2) ** 2; return 3958.8 * 2 * Math.asin(Math.sqrt(h)); };
  const digits = (s) => String(s || '').replace(/\D/g, '');

  // everything the driver needs; each problem names the field and says how to fix it
  function check(a, cafeLL, maxMi) {
    const p = [];
    if (!/^\s*\d+[a-z]?\s+\S+/i.test(a.street || '')) p.push({ field: 'street', text: 'Add the house or building number and street, like 5500 Campanile Dr' });
    const z = digits(a.zip);
    if (z.length !== 5) p.push({ field: 'zip', text: 'Add the 5-digit ZIP code' });
    else if (!ZIPS[z]) p.push({ field: 'zip', text: `We don’t deliver to ${z} yet. Try pickup.` });
    else { const d = miles(ZIPS[z], cafeLL); if (d > maxMi) p.push({ field: 'zip', text: `That’s about ${d.toFixed(1)} miles away. We deliver up to ${maxMi} miles. Try pickup.` }); }
    // every question gets an answer: the detail, or "none" (never left blank, never made up)
    const has = (k) => !!String(a[k] || '').trim(), none = (k) => !!(a.none || {})[k];
    const must = a.kind === 'Apartment' || a.kind === 'Dorm';
    if (!has('unit') && (must || !none('unit'))) p.push({ field: 'unit', text: a.kind === 'Dorm' ? 'Add your room number so the driver finds your door' : must ? 'Add your apartment number so the driver finds your door' : 'Add the apartment, suite or unit, or tap “No unit” so the driver knows' });
    if (!has('building') && (a.kind === 'Dorm' || !none('building'))) p.push({ field: 'building', text: a.kind === 'Dorm' ? 'Add the name of your residence hall' : 'Add the building or complex name, or tap “No building name”' });
    if (!has('gate') && !none('gate')) p.push({ field: 'gate', text: 'Add the gate or door code, or tap “No code” so the driver isn’t stuck outside' });
    if (!has('notes') && !none('notes')) p.push({ field: 'notes', text: 'Tell the driver where to park or which entrance, or tap “Nothing to add”' });
    if (digits(a.phone).length !== 10) p.push({ field: 'phone', text: 'Add a 10-digit phone number so the driver can reach you' });
    return p;
  }
  // one line for the screens: "5500 Campanile Dr, Room 214, Zura Hall"
  const short = (a) => [a.street, a.unit && (a.kind === 'Dorm' ? `Room ${a.unit}` : /^\d/.test(a.unit) ? `Apt ${a.unit}` : a.unit), a.building].filter(Boolean).join(', ');
  const dropName = (k) => (DROPS.find((d) => d[0] === k) || DROPS[0])[1];
  return { check, short, miles, dropName, ZIPS, KINDS, DROPS };
})();
export { Delivery };
export default Delivery;
