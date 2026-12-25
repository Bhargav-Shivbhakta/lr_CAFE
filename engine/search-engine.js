
// ---------- search: understands what people type ----------
const STOP = new Set('i im want wanna a an the with and some something me give show for of to please any like get have do you got what whats is are can could would need looking my in on at from that this one or also just food find craving crave where there id guys u ya your yall has dish dishes item items options option anything something somethin everything order ordering buy menu today right now kind type sort get gimme pls plz thanks thank dollar dollars buck bucks usd less more than or available serve served sell selling yes ok okay how much price cost hey hi hello lol eats eat grub'.split(' '));
const SYN = { cold: ['iced', 'cold', 'frappe'], ice: ['iced'], frozen: ['frappe', 'blended', 'smoothie'], shake: ['frappe', 'smoothie'], dessert: ['pastry', 'cookie', 'brownie', 'crepe', 'waffle', 'muffin'],
  sweet: ['pastry', 'cookie', 'mocha', 'pancake', 'crepe', 'waffle', 'muffin', 'brownie'], treat: ['pastry', 'cookie', 'brownie'], healthy: ['salad', 'bowl', 'fruit', 'granola', 'light', 'smoothie'], light: ['salad', 'bowl', 'fruit', 'light', 'soup'],
  meat: ['bacon', 'sausage', 'ham', 'steak', 'beef', 'chicken', 'turkey', 'chorizo', 'pastrami', 'salami'], pork: ['bacon', 'ham', 'sausage', 'chorizo', 'pepperoni'], beef: ['burger', 'steak', 'beef', 'rib', 'bolognese'],
  fish: ['salmon', 'tuna', 'shrimp', 'ahi', 'lox'], seafood: ['shrimp', 'salmon', 'tuna', 'ahi', 'lox'], spicy: ['chipotle', 'jalapeno', 'buffalo', 'diavola', 'honey', 'spicy', 'chorizo', 'ranchero', 'cajun', 'sriracha'],
  hot: ['hot', 'house', 'espresso', 'americano', 'cappuccino', 'latte', 'tea'], warm: ['hot', 'soup', 'latte'], noodle: ['pasta', 'rigatoni', 'alfredo', 'tortellini'], pasta: ['pasta', 'rigatoni', 'alfredo', 'bolognese'],
  dinner: ['lunch'], supper: ['lunch'], drink: ['drink'], drinks: ['drink'], caffeine: ['coffee', 'espresso', 'redbull', 'tea'], energy: ['redbull', 'espresso', 'coffee'], fruit: ['fruit', 'berry', 'banana', 'strawberry', 'orange', 'apple', 'smoothie', 'juice'],
  cheesy: ['cheese', 'cheesy', 'parmesan', 'mozzarella', 'alfredo', 'cheddar', 'swiss', 'provolone', 'feta', 'melt'], egg: ['egg', 'omelette', 'benedict', 'skillet'], bread: ['bagel', 'croissant', 'toast', 'bread'], snack: ['snack', 'fries', 'chips', 'cookie', 'hummus'],
  sandwich: ['sandwich', 'sub', 'panini', 'melt', 'club', 'blt'], chocolate: ['chocolate', 'mocha', 'nutella', 'brownie'], milk: ['milk', 'latte', 'steamer'], green: ['matcha', 'green', 'salad'], veggie: ['veggie', 'vegetarian', 'vegan'],
  filling: ['burrito', 'skillet', 'burger', 'pasta', 'sandwich', 'benedict', 'omelette'], hearty: ['burrito', 'skillet', 'burger', 'pasta'], frappuccino: ['frappe'], frapp: ['frappe'], frap: ['frappe'], cocoa: ['chocolate'],
  carb: ['pasta', 'bagel', 'pancake', 'toast', 'pizza', 'fries', 'croissant'], share: ['pizza', 'fries', 'wings', 'hummus', 'chips', 'quesadilla'], kid: ['tender', 'pancake', 'quesadilla', 'waffle'], hungry: ['burrito', 'skillet', 'burger', 'pasta', 'sandwich', 'omelette'], starving: ['burrito', 'skillet', 'burger', 'pasta', 'sandwich'], protein: ['chicken', 'egg', 'steak', 'salmon', 'turkey', 'bacon'],
  pop: ['soda', 'redbull'], juice: ['juice', 'lemonade'], burger: ['burger'], omelet: ['omelette'], omlette: ['omelette'], omelete: ['omelette'], expresso: ['espresso'], sandwhich: ['sandwich'], sandwitch: ['sandwich'], cappucino: ['cappuccino'], capuccino: ['cappuccino'], machiato: ['macchiato'], macha: ['matcha'], crossaint: ['croissant'], croisant: ['croissant'], kesadilla: ['quesadilla'] };
// things we don't sell: say so, and point at the nearest thing we do
const SIMILAR = { sushi: ['Salmon', 'Ahi tuna', 'Shrimp'], poke: ['Ahi tuna', 'Salmon salad'], ramen: ['Soup', 'Pasta'], pho: ['Soup'], taco: ['Burrito', 'Quesadilla'], nacho: ['Quesadilla', 'Chips'],
  boba: ['Thai tea', 'Matcha', 'Iced tea'], decaf: ['Tea', 'Hot chocolate', 'Steamer'], donut: ['Muffin', 'Croissant', 'Cookie'], doughnut: ['Muffin', 'Croissant', 'Cookie'], cake: ['Brownie', 'Muffin', 'Cookie'],
  icecream: ['Frappe', 'Smoothie'], gelato: ['Frappe', 'Smoothie'], hotdog: ['Burger', 'Sandwich'], 'fried chicken': ['Chicken tenders', 'Wings'],
  beer: ['Italian soda', 'Red Bull', 'Lemonade'], wine: ['Italian soda', 'Hibiscus refresher'], soda: ['Italian soda', 'Red Bull', 'Lemonade'], oatmeal: ['Granola', 'Acai bowl'], yogurt: ['Granola', 'Acai bowl', 'Fruit bowl'],
  rice: ['Skillet', 'Burrito'], curry: ['Shakshouka', 'Soup'], dumpling: ['Quesadilla'], noodle: ['Pasta'], 'mac cheese': ['Chicken Alfredo', 'Grilled cheese', 'Quesadilla'], maccheese: ['Chicken Alfredo', 'Grilled cheese', 'Quesadilla'],
  lasagna: ['Rigatoni', 'Bolognese', 'Pasta'], kombucha: ['Refresher', 'Iced tea', 'Lemonade'], cheesecake: ['Brownie', 'Cookie', 'Crepe'], pretzel: ['Bagel', 'Croissant', 'Chips'], milkshake: ['Frappe', 'Smoothie'], shake: ['Frappe', 'Smoothie'],
  cereal: ['Granola', 'Acai bowl'], popcorn: ['Chips', 'Fries'], sake: ['Italian soda', 'Hibiscus refresher'], margarita: ['Lemonade', 'Italian soda'], 'pad thai': ['Pasta'], padthai: ['Pasta'], 
  lobster: ['Shrimp', 'Salmon'], 'boba tea': ['Thai tea', 'Matcha', 'Iced tea'], 'hot dog': ['Burger', 'Sandwich'], 'ice cream': ['Frappe', 'Smoothie'], 'fried rice': ['Skillet', 'Burrito'], friedrice: ['Skillet', 'Burrito'], sushi: ['Salmon', 'Ahi tuna', 'Shrimp'] };
// when there's nothing close, these are always worth suggesting
const STARTERS = ['Cold brew', 'Breakfast burrito', 'Short rib grilled cheese', 'Chocolate chip cookie'];
const SPELL = { omelet: 'omelette', omlette: 'omelette', omelete: 'omelette', expresso: 'espresso', sandwhich: 'sandwich', sandwitch: 'sandwich', cappucino: 'cappuccino', capuccino: 'cappuccino', machiato: 'macchiato',
  macha: 'matcha', crossaint: 'croissant', croisant: 'croissant', kesadilla: 'quesadilla', quesadila: 'quesadilla', frappuccino: 'frappe', frapuccino: 'frappe', frapp: 'frappe', frap: 'frappe', burito: 'burrito', buritto: 'burrito' };
const DIET = { vegan: 'vg', vegetarian: 'v', veg: 'v', veggie: 'v', 'gluten-free': 'gf', glutenfree: 'gf', gf: 'gf' };
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/®/g, '').replace(/[^a-z0-9$.\s-]/g, ' ');
const sing = (w) => w.length > 4 && /(ches|shes|xes|oes)$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 9); return d[a.length][b.length]; }
const words = (s) => norm(s).split(/[\s-]+/).filter(Boolean).map(sing);
const INDEX = ITEMS.map((it) => { const w = WHERE[it.id] || ['', '', '']; const meal = w[0] === 'Drinks' ? 'drink beverage' : w[0];
  const fields = [[words(it.n), 5], [words(w[1] + ' ' + w[2] + ' ' + (CATNAME[it.c] || '')), 3], [words(meal), 3], [words(KEYS[it.id] || ''), 2], [words(it.d), 2]];
  return { it, fields }; });
const ALLW = new Set(INDEX.flatMap((x) => x.fields.flatMap(([ws]) => ws)));
const ALLA = [...ALLW].filter((w) => w.length > 2);
const VOCAB = [...new Set(INDEX.flatMap((x) => x.fields[0][0].concat(x.fields[1][0])))].filter((w) => w.length > 2);
function hit(token, fields) { let best = 0;
  for (const [ws, wt] of fields) for (const w of ws) {
    let s = 0; if (w === token) s = 1; else if (token.length >= 3 && w.startsWith(token) && (token.length >= 4 || w.length <= token.length + 2)) s = 0.8; else if (w.length >= 4 && token.startsWith(w) && w.length >= token.length - 3) s = 0.7;
    else if (token.length >= 5 && lev(token, w) <= (token.length >= 7 ? 2 : 1)) s = 0.6;
    else if (token.length === 4 && w.length >= 3 && w.length <= 6 && (lev(token, w) <= 1 || lev(sing(token), w) <= 1)) s = 0.5;
    if (s * wt > best) best = s * wt; }
  return best; }
const NAMEW = new Map(INDEX.map((x) => [x, x.fields[0][0].filter((w) => !STOP.has(w) && w.length > 1)]));
const close = (t, w) => t === w || (t.length >= 4 && (w.startsWith(t) || (t.startsWith(w) && w.length >= 4))) || (t.length >= 4 && Math.abs(t.length - w.length) <= 2 && lev(t, w) <= (t.length >= 7 ? 2 : 1));
function cover(x, qt) { const nw = NAMEW.get(x); if (!nw.length || !qt.length) return 0; const got = nw.filter((w) => qt.some((t) => close(t, w))).length / nw.length; return got >= 0.6 ? got * got : 0; }
function search(raw) {
  let q = norm(raw), max = null, notes = [], diets = [];
  let pm = q.match(/(under|below|less than|cheaper than|max|up to|<)\s*\$?\s*(\d+(\.\d+)?)/); if (pm) { max = +pm[2]; q = q.replace(pm[0], ' '); notes.push('under $' + pm[2]); }
  else if ((pm = q.match(/\$?\s*(\d+(\.\d+)?)\s*(dollars?|bucks?)?\s*(or less|or under|and under|max)/))) { max = +pm[1]; q = q.replace(pm[0], ' '); notes.push('under $' + pm[1]); }
  if (/\bcheap(est)?\b|\bbudget\b|\baffordable\b/.test(q)) { max = max || 8; q = q.replace(/\bcheap(est)?\b|\bbudget\b|\baffordable\b/g, ' '); notes.push('under $8'); }
  q = q.replace(/\b(no gluten|celiac( friendly)?|without gluten)\b/g, 'gluten-free').replace(/\bmeat[\s-]*free\b|\bwithout meat\b/g, 'vegetarian').replace(/\bglu+t+[aeiou]*n[\s-]*fre+\b/g, 'gluten-free').replace(/gluten[\s-]*free/g, 'gluten-free').replace(/\bno meat\b|\bmeatless\b|\bplant[\s-]*based\b/g, 'vegetarian').replace(/\bdairy[\s-]*free\b/g, 'vegan');
  q = q.replace(/\b(hot )?cocoa\b/g, 'hot chocolate')
    .replace(/\b(i )?(dont|don t|do not|cant|can t|cannot) eat (meat|beef|pork|chicken)\b|\bi m vegetarian\b|\bim vegetarian\b|\bno meat\b|\bwithout meat\b/g, ' vegetarian ')
    .replace(/\b(i )?(dont|don t|do not|cant|can t|cannot) (eat|have) (dairy|animal products)\b|\bi m vegan\b|\bim vegan\b/g, ' vegan ')
    .replace(/\b(i )?(dont|don t|do not|cant|can t|cannot) (eat|have) gluten\b/g, ' gluten-free ');
  // dairy: every drink can be made with oat, almond, soy or coconut milk, so for drinks it's a choice, not a filter
  const dairy = /\b(no|without|non|free of) dairy\b|\bdairy[\s-]*free\b|\blactose([\s-]*free| intolerant)?\b|\bnon[\s-]*dairy\b/;
  if (dairy.test(q) && /\b(latte|lattes|mocha|chai|coffee|matcha|cappuccino|macchiato|drink|drinks|frappe|cortado|americano)\b/.test(q)) { q = q.replace(dairy, ' '); notes.push('ask for oat, almond, soy or coconut milk'); }
  // "what's popular", "best breakfast", "what do you recommend": the café's favorites
  let fav = false; if (/\b(popular|best|bestsellers?|best sellers?|favorites?|favourites?|recommend(ed|ations?)?|signature|famous|top|must try|whats good|what s good)\b/.test(q)) { fav = true; q = q.replace(/\b(popular|best|bestsellers?|best sellers?|favorites?|favourites?|recommend(ed|ations?)?|signature|famous|top|must try|whats good|what s good)\b/g, ' '); notes.push('our favorites'); }
  let toks = q.split(/\s+/).filter(Boolean).filter((t) => !STOP.has(t));
  toks = toks.map((t) => SPELL[t] || SPELL[sing(t)] || t).map((t) => (DIET[t] || t.length < 4 ? t : t.startsWith('vegeta') || t.startsWith('vegita') || lev(t, 'vegetarian') <= 2 ? 'vegetarian' : t.length <= 6 && lev(t, 'vegan') <= 1 && t !== 'pecan' ? 'vegan' : t));
  // is this the name of a dish? ("breakfast burrito", "iced tea", "hot chocolate") then every word stays a word
  const nameHit = (ts) => ts.length > 0 && INDEX.some((x) => ts.every((t) => x.fields[0][0].includes(sing(t))));
  const MEALW = { breakfast: 'Breakfast', brunch: 'Breakfast', lunch: 'Lunch & dinner', dinner: 'Lunch & dinner', supper: 'Lunch & dinner', dessert: 'Sweets', desserts: 'Sweets', drink: 'Drinks', drinks: 'Drinks', beverage: 'Drinks', beverages: 'Drinks' };
  let meal = null;
  if (!nameHit(toks)) toks = toks.filter((t) => { if (MEALW[t]) { meal = MEALW[t]; return false; } return true; });
  const DRINKW = /^(latte|lattes|mocha|mochas|chai|tea|teas|coffee|matcha|americano|brew|lemonade|frappe|frappes|frappuccino|espresso|cappuccino|macchiato|cortado|steamer|refresher|smoothie)$/;
  const MODW = /^(iced|ice|hot|warm|oat|oatmilk|almond|soy|coconut|milk|extra|shot|shots|large|small|medium|double|triple|grande|venti|tall|whip|whipped|cream|no|light|sugar|sugarfree|syrup|cold)$/;
  if (toks.some((t) => DRINKW.test(t)) && !nameHit(toks)) { const k = toks.filter((t) => !MODW.test(t)); if (k.length && k.length < toks.length) { toks = k; meal = meal || 'Drinks'; } }
  const ORIG = {}; toks.forEach((t) => { ORIG[sing(t)] = t; });
  toks = toks.filter((t) => { if (DIET[t] && !(t === 'veggie' && toks.length > 1 && /burrito|crepe|wrap|patty|bagel|pizza|omelet/.test(q))) { diets.push(DIET[t]); return false; } return true; }).map(sing);
  diets = [...new Set(diets)]; diets.forEach((d) => notes.push({ vg: 'vegan', v: 'vegetarian', gf: 'gluten-free' }[d]));
  const okDiet = (it) => (!fav || it.f.includes('p') || it.f.includes('s')) && diets.every((d) => d === 'v' ? it.f.includes('v') || it.f.includes('vg') : it.f.includes(d)) && (max == null || it.p <= max) && (!meal || (WHERE[it.id] || [''])[0] === meal);
  if (meal) notes.push({ Breakfast: 'breakfast', 'Lunch & dinner': 'lunch & dinner', Sweets: 'sweets', Drinks: 'drinks' }[meal]);
  const DF = {}, BEST = {}; const rare = (t) => { if (DF[t] == null) { const hs = INDEX.map((x) => hit(t, x.fields)); DF[t] = hs.filter((h) => h > 0).length; BEST[t] = Math.max(...hs, 0.01); } return 1 + Math.log(INDEX.length / (1 + DF[t])); };
  const score = (x, mode) => { let total = 0, n = 0;
    for (const t of toks) { const alts = [t].concat(ORIG[t] && ORIG[t] !== t ? [ORIG[t]] : [], SYN[t] || []); const s = Math.max(...alts.map((a) => hit(a, x.fields) * (a === t || a === ORIG[t] ? 1 : 0.6)));
      if (s > 0) { total += mode === 'any' ? (s / (rare(t), BEST[t])) * rare(t) : s; n++; } else if (mode === 'all') return 0; }
    total += cover(x, toks) * 12;
    return mode === 'all' ? total : (n ? total * n / toks.length : 0); };
  const pool = INDEX.filter((x) => okDiet(x.it));
  const rankS = (mode) => pool.map((x) => ({ it: x.it, x, s: toks.length ? score(x, mode) : 1 })).filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || (!toks.length && !meal ? ((WHERE[a.it.id] || [''])[0] === 'Drinks') - ((WHERE[b.it.id] || [''])[0] === 'Drinks') : 0) || (b.it.f.includes('p') - a.it.f.includes('p')) || a.it.p - b.it.p);
  // a dish that really has every word you typed (in its name or what's in it) always shows; looser matches only when they're close to the best
  const exact = (x) => toks.every((t) => x.fields.some(([ws]) => ws.some((w) => w === t || (t.length >= 4 && w.startsWith(t)))));
  const cut = (l) => { if (!l.length || !toks.length) return l.map((r) => r.it); const top = l[0].s; return l.filter((r) => r.s >= top * 0.55 || exact(r.x)).map((r) => r.it); };
  let list = cut(rankS('all')), partial = false;
  if (!list.length && meal) { const m0 = meal; meal = null; const wide = INDEX.filter((x) => okDiet(x.it)); const keep = pool.length; pool.length = 0; pool.push(...wide); list = cut(rankS('all'));
    if (!list.length && m0 === 'Sweets') list = cut(rankS('all').length ? rankS('all') : wide.map((x) => ({ it: x.it, x, s: hit('sweet', x.fields) + hit('dessert', x.fields) + hit('pastry', x.fields) + hit('chocolate', x.fields) + hit('crepe', x.fields) + hit('waffle', x.fields) })).filter((r) => r.s > 0).sort((a, b) => b.s - a.s));
    if (list.length) notes.push('nothing in ' + ({ Breakfast: 'breakfast', 'Lunch & dinner': 'lunch & dinner', Sweets: 'sweets', Drinks: 'drinks' }[m0]) + ', so here is the closest'); }
  const joined = toks.join(' '), flat = toks.join('');
  const simKey = (t0) => { const forms = [...new Set([t0, ORIG[t0] || t0])]; if (forms.some((t) => ALLW.has(t) || SYN[t]) || t0.length < 4) return null; // closest wins, using the word as typed too
    const ks = Object.keys(SIMILAR).filter((k) => !k.includes(' ')).map((k) => [k, Math.min(...forms.map((t) => (Math.abs(k.length - t.length) <= 2 ? lev(t, k) : 9)))]).filter(([k, d]) => d <= (k.length >= 5 ? 2 : 1)).sort((a, b) => a[1] - b[1]);
    if (!ks.length) return null; const vd = Math.min(9, ...forms.flatMap((t) => ALLA.filter((w) => close(t, w)).map((w) => (w === t ? 0 : lev(t, w))))); return ks[0][1] < vd ? ks[0][0] : null; };
  const rawFlat = norm(raw).replace(/[^a-z]/g, ''), multi = Object.keys(SIMILAR).filter((k) => k.includes(' ')).find((k) => { const kf = k.replace(/ /g, ''); return lev(flat, kf) <= 2 || (rawFlat.length >= kf.length && rawFlat.includes(kf)) || lev(joined, k) <= 2; });
  const sim = SIMILAR[joined] || SIMILAR[flat] || (multi && SIMILAR[multi]) || toks.map((t) => (ALLW.has(t) ? null : SIMILAR[t]) || SIMILAR[simKey(t)]).find(Boolean) || null;
  const onMenu = toks.every((t) => ALLW.has(t)), knownNo = !onMenu && (SIMILAR[joined] || SIMILAR[flat] || multi || toks.some((t) => (SIMILAR[t] && !ALLW.has(t)) || simKey(t)));
  if (sim && (knownNo || !toks.every((t) => ALLW.has(t) || VOCAB.some((w) => close(t, w))))) list = [];          // e.g. 'boba tea': don't pretend plain tea is boba
  if (!list.length && toks.length > 1 && !sim) { list = cut(rankS('any')); partial = list.length > 0; }
  const near = sim || toks.map((t) => VOCAB.map((w) => [w, lev(t, w)]).filter(([w, d]) => t.length >= 4 && d <= Math.max(1, Math.floor(t.length / 3))).sort((a, b) => a[1] - b[1])[0]).filter(Boolean).map(([w]) => w);
  return { list, partial, notes, toks, near: near.length || list.length ? near : STARTERS };
}
