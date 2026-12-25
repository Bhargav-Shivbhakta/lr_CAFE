// Makes the shared engines importable by the server and the phone app.
// engine/*.js stays the one source (the mockup and the tests load it); this writes ES modules to packages/engine/src.
// Run: node engine/build-modules.mjs          (writes)
//      node engine/build-modules.mjs --check  (fails if packages/engine is out of date; part of npm run check)
import fs from 'node:fs'; import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname), out = path.join(here, '../packages/engine/src');
const ENGINES = { 'bag-engine': 'Bag', 'checkout-engine': 'Checkout', 'delivery-engine': 'Delivery', 'rewards-engine': 'Rewards' };
let stale = 0;
for (const [file, name] of Object.entries(ENGINES)) {
  const src = fs.readFileSync(path.join(here, `${file}.js`), 'utf8');
  const body = `// GENERATED from engine/${file}.js by engine/build-modules.mjs. Do not edit here: edit engine/${file}.js and run it again.\n${src.trimEnd()}\nexport { ${name} };\nexport default ${name};\n`;
  const dest = path.join(out, `${file}.js`);
  if (process.argv.includes('--check')) { if (!fs.existsSync(dest) || fs.readFileSync(dest, 'utf8') !== body) { console.error(`packages/engine/src/${file}.js is out of date: run node engine/build-modules.mjs`); stale++; } }
  else fs.writeFileSync(dest, body);
}
if (stale) process.exit(1);
console.log(process.argv.includes('--check') ? 'engine modules up to date' : 'engine modules written');
