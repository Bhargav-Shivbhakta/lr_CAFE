// Builds the search exam: thousands of things people really type, each with the right answer worked out
// from the menu data (never from the search engine itself). Used by search-check.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { low, words, wb, wbLoose } from './text-match.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const menu = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/menu.json'), 'utf8')).items;
const og = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/order-groups.json'), 'utf8'));

// a fixed random so the exam is the same every day
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (a) => a[Math.floor(rnd() * a.length)];

const WRAP = ['{q}', '{q}?', 'do you have {q}', 'do you guys have {q}?', 'any {q}', 'show me {q}', 'i want {q}', 'i want a {q}', '{q} please', 'looking for {q}', 'can i get {q}', 'can I get a {q}?', 'got any {q}?', 'id like {q}', 'craving {q}', 'find {q}', 'where is the {q}', 'is there {q}', '{Q}', 'one {q}'];
const wrap = (q, n) => { const out = new Set([q]); while (out.size < n) out.add(pick(WRAP).replace('{q}', q).replace('{Q}', q.toUpperCase())); return [...out]; };

// typing mistakes people make on a phone
const KEYS = 'qwertyuiop asdfghjkl zxcvbnm'.split(' ');
const near = (c) => { for (const row of KEYS) { const i = row.indexOf(c); if (i >= 0) return row[i + 1] || row[i - 1]; } return c; };
// a typo that is just as close to another word on the menu is a different word, not a mistake (mano: mango or mayo?)
const MENUW = new Set(menu.flatMap((m) => low(m.name + ' ' + m.desc).split(/[^a-z]+/)).filter((x) => x.length > 2));
function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
const ambiguous = (t, w) => [...MENUW].some((x) => x !== w && !x.startsWith(w) && !w.startsWith(x) && Math.abs(x.length - t.length) <= 1 && lev(t, x) <= 1);
function typos(w) { return rawTypos(w).filter((t) => !ambiguous(t, w)); }
function rawTypos(w) {
  if (w.length < 5) return [];
  const m = 1 + Math.floor(rnd() * (w.length - 2)), out = new Set();
  out.add(w.slice(0, m) + w.slice(m + 1));                              // dropped letter
  out.add(w.slice(0, m) + w[m + 1] + w[m] + w.slice(m + 2));            // swapped letters
  out.add(w.slice(0, m) + w[m] + w.slice(m));                           // doubled letter
  out.add(w.slice(0, m) + near(w[m]) + w.slice(m + 1));                  // next key on the keyboard
  out.delete(w); return [...out];
}

const cases = [];
const add = (kind, q, expect) => cases.push({ kind, q, ...expect });
const NAMEW = menu.map((m) => words(m.name));
const owners = (w) => menu.filter((m, i) => NAMEW[i].includes(w)).map((m) => m.id);

// 1. every dish by its name, said many ways
for (const m of menu) for (const q of wrap(low(m.name), 14)) add('name', q, { top: m.id, k: 3 });
// 2. typos in dish names
for (const m of menu) { const ws = words(m.name);
  ws.forEach((w, i) => typos(w).forEach((t) => { const q = ws.map((x, j) => (j === i ? t : x)).join(' '); add('name typo', q, { top: m.id, k: 5 }); add('name typo', pick(WRAP).replace('{q}', q).replace('{Q}', q), { top: m.id, k: 5 }); })); }
// 3. one telling word for a dish (only that dish has it in its name)
for (const m of menu) for (const w of words(m.name)) if (w.length >= 5 && owners(w).length === 1) { add('one word', w, { top: m.id, k: 3 }); typos(w).slice(0, 2).forEach((t) => add('one word typo', t, { top: m.id, k: 5 })); }

// 4. diets, with typos and with meals
const DIETS = {
  v: ['vegetarian', 'veggie', 'vegetarian options', 'no meat', 'meatless', 'plant based', 'meat free', 'vegeterian', 'vegatarian', 'vegitarian', 'vegetarain', 'vegtarian', 'vegeterian options', 'vegetarian food', 'veggie food', 'something vegetarian'],
  vg: ['vegan', 'vegan options', 'vegan food', 'vegn', 'vegaan', 'veagn', 'something vegan', 'anything vegan'],
  gf: ['gluten free', 'gluten-free', 'glutenfree', 'no gluten', 'gluten fre', 'glutten free', 'gluten free options', 'celiac friendly', 'gf'],
};
const ok = (m, d) => (d === 'v' ? m.flags.includes('v') || m.flags.includes('vg') : m.flags.includes(d));
const MEALQ = { '': null, breakfast: 'Breakfast', lunch: 'Lunch & dinner', dinner: 'Lunch & dinner', dessert: null, drinks: 'Drinks' };
const mealOf = (id) => (og.where[id] || [''])[0];
for (const [d, terms] of Object.entries(DIETS)) for (const t of terms) for (const [mw, meal] of Object.entries(MEALQ)) {
  const exists = menu.some((m) => ok(m, d) && (!meal || mealOf(m.id) === meal));
  const q = mw ? (rnd() < 0.5 ? `${t} ${mw}` : `${mw} ${t}`) : t;
  for (const w of wrap(q, 6)) add('diet', w, { diet: d, meal: exists ? meal : null, nonempty: exists });
}

// 5. prices
const PRICE = ['under ${n}', 'under {n}', 'under {n} dollars', 'less than ${n}', 'below {n}', 'cheaper than ${n}', '{n} dollars or less', 'max ${n}', 'up to ${n}', 'under ${n} breakfast', 'breakfast under ${n}', 'lunch under ${n}', 'drinks under ${n}', 'something sweet under ${n}', 'vegan under ${n}', 'vegetarian lunch under ${n}', 'coffee under ${n}'];
for (const p of PRICE) for (let n = 3; n <= 25; n++) {
  const q = p.replace('{n}', n), meal = /breakfast/.test(q) ? 'Breakfast' : /lunch/.test(q) ? 'Lunch & dinner' : /drinks|coffee/.test(q) ? 'Drinks' : null;
  const diet = /vegan/.test(q) ? 'vg' : /vegetarian/.test(q) ? 'v' : null;
  const exists = menu.some((m) => m.price <= n && (!meal || mealOf(m.id) === meal) && (!diet || ok(m, diet)));
  add('price', q, { max: n, meal: exists ? meal : null, diet, nonempty: exists && !/sweet|coffee/.test(q) });
}
for (const q of ['cheap', 'cheap eats', 'something cheap', 'budget', 'affordable lunch', 'cheapest drink']) add('price', q, { maxLoose: 9, nonempty: true });

// 6. kinds of food and drink: every dish with the word in its name shows, and the first results have it
const KINDS = ['burger', 'pizza', 'pasta', 'salad', 'sandwich', 'wrap', 'omelette', 'pancake', 'crepe', 'latte', 'mocha', 'frappe', 'smoothie', 'tea', 'matcha', 'cookie', 'muffin', 'scone', 'croissant', 'bagel', 'burrito', 'benedict', 'skillet', 'soup', 'fries', 'lemonade', 'refresher', 'espresso', 'cold brew', 'chai', 'panini', 'quesadilla', 'waffle', 'toast', 'hot chocolate', 'americano', 'cappuccino', 'macchiato', 'cortado', 'brownie', 'juice', 'wings', 'tenders', 'hummus', 'granola'];
const PLURAL = { burger: 'burgers', pizza: 'pizzas', sandwich: 'sandwiches', wrap: 'wraps', pancake: 'pancakes', crepe: 'crepes', latte: 'lattes', cookie: 'cookies', muffin: 'muffins', scone: 'scones', croissant: 'croissants', bagel: 'bagels', burrito: 'burritos', salad: 'salads', smoothie: 'smoothies', omelette: 'omelettes', waffle: 'waffles', frappe: 'frappes', mocha: 'mochas' };
const ALT = { omelette: ['omelet', 'omlette', 'omelete'], crepe: ['crêpe'], frappe: ['frappuccino', 'frapp'], sandwich: ['sandwhich', 'sandwitch'], croissant: ['crossaint', 'croisant'], burrito: ['burito', 'buritto'], cappuccino: ['capuccino', 'cappucino'], espresso: ['expresso'], macchiato: ['machiato'], quesadilla: ['quesadila', 'kesadilla'], 'hot chocolate': ['hot cocoa', 'cocoa'], matcha: ['macha'] };
const has = (m, k) => wb(words(m.name).join(' '), k);
for (const k of KINDS) {
  let ids = menu.filter((m) => has(m, k)).map((m) => m.id); if (!ids.length) continue;
  const mc = {}; ids.forEach((id) => { const ml = (og.where[id] || [''])[0]; mc[ml] = (mc[ml] || 0) + 1; }); const main = Object.entries(mc).sort((a, b) => b[1] - a[1])[0][0];
  if (k !== 'tea') ids = ids.filter((id) => (og.where[id] || [''])[0] === main);
  for (const q of [k, PLURAL[k], ...(ALT[k] || [])].filter(Boolean)) for (const w of wrap(q, 10)) add('kind', w, { includeAll: ids, topWord: k, topN: Math.min(3, ids.length) });
}

// 7. what's in it: a dish with the word in its name always shows, and the first results have it somewhere
const ING = ['bacon', 'avocado', 'chicken', 'salmon', 'mushroom', 'spinach', 'tomato', 'pesto', 'shrimp', 'ham', 'turkey', 'steak', 'sausage', 'chorizo', 'tuna', 'strawberry', 'banana', 'blueberry', 'caramel', 'vanilla', 'chocolate', 'pumpkin', 'cinnamon', 'honey', 'coconut', 'oat', 'egg', 'cheese', 'feta', 'hummus', 'jalapeno', 'peanut', 'nutella', 'raspberry', 'matcha', 'lemon', 'peach', 'mango'];
for (const g of ING) {
  const inName = menu.filter((m) => wb(words(m.name).join(' '), g)).map((m) => m.id);
  const anywhere = menu.filter((m) => wbLoose(words(m.name + ' ' + m.desc).join(' '), g)).map((m) => m.id);
  if (!anywhere.length) { add('not on menu', g, { empty: true }); continue; }
  for (const q of [g, `${g} dishes`, `${g} food`, `what has ${g}`, `with ${g}`, `something with ${g}`, `${g} please`, `anything with ${g}`, `${g}?`, `do you have ${g}`, `i want ${g}`, ...typos(g).slice(0, 3)]) add('ingredient', q, { includeAll: inName, topAny: anywhere, topN: Math.min(3, anywhere.length) });
}

// 8. things the café doesn't sell: say so, and suggest something close
const NOPE = ['sushi', 'boba', 'ramen', 'pho', 'tacos', 'nachos', 'donut', 'doughnut', 'cake', 'ice cream', 'gelato', 'beer', 'wine', 'hot dog', 'curry', 'dumplings', 'fried rice', 'poke', 'lasagna', 'kombucha', 'cheesecake', 'pretzel', 'milkshake', 'cereal', 'oatmeal', 'yogurt', 'popcorn', 'sake', 'margarita', 'boba tea', 'pad thai', 'falafel bowl', 'ribs', 'lobster'];
const LEAD = { 'falafel bowl': 'falafel', ribs: 'rib' };
for (const n of NOPE) {
  if (LEAD[n]) { const ids = menu.filter((m) => wb(words(m.name).join(' '), LEAD[n])).map((m) => m.id); for (const q of wrap(n, 10)) add('not on menu', q, { topAny: ids, topN: 1 }); typos(n).slice(0, 3).forEach((t) => add('not on menu typo', t, { topAny: ids, topN: 1 })); continue; }
  const really = menu.some((m) => wb(words(m.name + ' ' + m.desc).join(' '), n));
  for (const q of wrap(n, 10)) add('not on menu', q, really ? { nonempty: true } : { empty: true, suggest: true });
  typos(n).slice(0, 3).forEach((t) => add('not on menu typo', t, { empty: !really, suggest: !really }));
}

// 9. moods and broad asks: something sensible always comes back
const MOOD = ['something sweet', 'sweet treat', 'healthy', 'something healthy', 'light', 'filling', 'spicy', 'hot drink', 'cold drink', 'iced', 'something cold', 'caffeine', 'energy', 'coffee', 'tea', 'breakfast', 'lunch', 'dinner', 'dessert', 'snack', 'drinks', 'something to share', 'kids', 'protein', 'warm', 'fruit', 'chocolate', 'cheesy', 'sandwiches', 'eggs', 'seafood', 'meat', 'carbs'];
for (const m of MOOD) for (const q of wrap(m, 14)) add('mood', q, { nonempty: true });
// 10. drink orders with how people say them
for (const d of ['latte', 'mocha', 'chai', 'tea', 'coffee', 'matcha', 'americano', 'cold brew', 'lemonade']) for (const t of ['iced', 'hot']) for (const extra of ['', ' with oat milk', ' oat milk', ' extra shot', ' with almond milk', ' large']) {
  const ids = menu.filter((m) => has(m, d)).map((m) => m.id); if (!ids.length) continue;
  add('drink order', `${t} ${d}${extra}`, { topAny: ids, topN: 1 });
}

// 11. what people say about themselves: "I don't eat meat", "I'm vegan", "lactose intolerant"
const SAY = { v: ["i don't eat meat", 'i dont eat meat', "i'm vegetarian", 'im vegetarian', 'i do not eat meat', "can't eat meat"], vg: ["i'm vegan", 'im vegan', "i don't eat dairy", 'i dont have animal products'], gf: ["i can't eat gluten", 'i dont eat gluten', "i don't eat gluten"] };
for (const [d, says] of Object.entries(SAY)) for (const t of says) for (const tail of ['', ' what can i get', ' breakfast', ' lunch']) {
  const meal = tail.includes('breakfast') ? 'Breakfast' : tail.includes('lunch') ? 'Lunch & dinner' : null, exists = menu.some((m) => ok(m, d) && (!meal || mealOf(m.id) === meal));
  add('says', t + tail, { diet: d, meal: exists ? meal : null, nonempty: true }); }
// 12. "what's popular", "best breakfast": the café's favorites
const fav = menu.filter((m) => m.flags.includes('p') || m.flags.includes('s')).map((m) => m.id);
for (const q of ['whats popular', "what's popular", 'popular', 'best sellers', 'bestseller', 'what do you recommend', 'recommendations', 'your favorites', 'favorites', 'signature drinks', 'what is good here', 'must try', 'top picks']) for (const w of wrap(q, 3)) add('favorites', w, { topAny: fav, topN: 3, nonempty: true });
for (const [mw, meal] of [['breakfast', 'Breakfast'], ['lunch', 'Lunch & dinner'], ['drinks', 'Drinks']]) for (const q of [`best ${mw}`, `popular ${mw}`, `recommended ${mw}`, `favorite ${mw}`]) add('favorites', q, { meal, nonempty: true });
// 13. hunger and who it's for
for (const q of ['im hungry', "i'm starving", 'starving', 'something filling', 'hearty', 'something for my kid', 'kids meal', 'for my son', 'something to share', 'snack']) for (const w of wrap(q, 3)) add('mood', w, { nonempty: true });
// 14. no dairy in a drink: show the drink, say it can be made with plant milk
for (const d of ['latte', 'mocha', 'chai', 'matcha', 'coffee', 'cappuccino']) for (const how of ['without dairy', 'no dairy', 'dairy free', 'lactose free', 'non dairy', 'for lactose intolerant']) {
  const ids = menu.filter((m) => has(m, d)).map((m) => m.id); if (ids.length) add('no dairy drink', `${d} ${how}`, { topAny: ids, topN: 1 }); }
fs.mkdirSync(path.join(ROOT, 'tools/qa/out'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'tools/qa/out/search-questions.json'), JSON.stringify(cases));
console.log(`${cases.length} search questions written`);
