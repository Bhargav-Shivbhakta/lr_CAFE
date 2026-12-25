// Delivery engine tests. Run: node engine/delivery.test.mjs
import fs from 'node:fs';
const Delivery = new Function(fs.readFileSync(new URL('./delivery-engine.js', import.meta.url), 'utf8') + '\nreturn Delivery;')();
let n = 0; const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } n++; };
const CAFE = [32.7599, -117.0646], f = (p) => p.map((x) => x.field);
const full = { street: '5500 Campanile Dr', zip: '92182', unit: '214', building: 'Zura Hall', gate: '', kind: 'Dorm', drop: 'hand', notes: 'Front desk', none: { gate: true }, phone: '(619) 555-0123' };
ok(Delivery.check(full, CAFE, 3.5).length === 0, 'a complete dorm address passes');
ok(f(Delivery.check({}, CAFE, 3.5)).join() === 'street,zip,unit,building,gate,notes,phone', 'an empty form asks every question');
ok(f(Delivery.check({ ...full, unit: '' }, CAFE, 3.5)).includes('unit'), 'a dorm needs a room number');
ok(f(Delivery.check({ ...full, kind: 'Dorm', none: { unit: true, gate: true } , unit: '' }, CAFE, 3.5)).includes('unit'), '"no unit" is not allowed for a dorm');
ok(Delivery.check({ ...full, kind: 'House', unit: '', building: '', none: { unit: true, building: true, gate: true } }, CAFE, 3.5).length === 0, 'a house can say "no unit" and "no building name"');
ok(f(Delivery.check({ ...full, gate: '', none: {} }, CAFE, 3.5)).includes('gate'), 'the gate code must be answered: a code or "No code"');
ok(f(Delivery.check({ ...full, notes: '', none: { gate: true } }, CAFE, 3.5)).includes('notes'), 'directions must be answered: something or "Nothing to add"');
ok(/13\.\d miles/.test(Delivery.check({ ...full, zip: '92037' }, CAFE, 3.5)[0].text), 'La Jolla is too far, and it says how far');
ok(/don’t deliver to 90210/.test(Delivery.check({ ...full, zip: '90210' }, CAFE, 3.5)[0].text), 'an unknown ZIP is refused clearly');
ok(f(Delivery.check({ ...full, phone: '555-01' }, CAFE, 3.5)).includes('phone'), 'the driver needs a 10-digit phone');
ok(f(Delivery.check({ ...full, street: 'Campanile Dr' }, CAFE, 3.5)).includes('street'), 'a street without a number is not enough');
ok(Delivery.short(full) === '5500 Campanile Dr, Room 214, Zura Hall', 'one line for screens');
console.log(`${n} delivery engine tests passed`);
