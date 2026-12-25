// Builds the web app from the mockup. One source (mockup/index.html), two sites:
//   site/            the web app for customers: full-screen on phones; on laptops, a full-height app beside a welcome panel.
//                    No demo controls, no phone frame. Can be added to the Home Screen (web app manifest + icons).
//   site/demo/       the pitch mockup exactly as it is: phone frame and demo controls.
// Run: node web/build.mjs   (GitHub Actions runs it on every push; see .github/workflows/pages.yml)
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'site'), src = fs.readFileSync(path.join(root, 'mockup/index.html'), 'utf8');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'menu'), { recursive: true }); fs.mkdirSync(path.join(out, 'demo'));

// files the page loads
fs.cpSync(path.join(root, 'mockup/brand'), path.join(out, 'brand'), { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'assets/menu'))) if (f.endsWith('-sq.webp')) fs.copyFileSync(path.join(root, 'assets/menu', f), path.join(out, 'menu', f));
fs.copyFileSync(path.join(root, 'assets/menu/cappuccino-hero.webp'), path.join(out, 'brand/welcome.webp'));

// app icons: the logo on the café's cream, for the Home Screen and the browser tab
const logo = path.join(root, 'mockup/brand/logo-clear.png');
for (const n of [180, 192, 512]) {
  const inner = await sharp(logo).resize(Math.round(n * 0.78), Math.round(n * 0.78), { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp({ create: { width: n, height: n, channels: 4, background: '#F6F0E6' } }).composite([{ input: inner, gravity: 'center' }]).png().toFile(path.join(out, `brand/icon-${n}.png`));
}
fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Living Room Coffeehouse', short_name: 'Living Room', start_url: './', scope: './', display: 'standalone',
  background_color: '#F6F0E6', theme_color: '#2B1D16', description: 'Order ahead at the Living Room: pickup, dine in or delivery, with House Key Rewards.',
  icons: [{ src: 'brand/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
}, null, 2));

// ---- the web app (site/index.html)
const head = `<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="brand/icon-192.png">
<link rel="apple-touch-icon" href="brand/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Living Room">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<style id="web-app">
/* the web app: no demo controls, no phone frame */
html[data-app] #demo-btn, html[data-app] .panel, html[data-app] .island, html[data-app] .homebar { display: none !important; }
html[data-app], html[data-app] body { background: #17100C; }
html[data-app] .stage { padding: 0; gap: 0; min-height: 100dvh; display: flex; justify-content: center; align-items: stretch; }
html[data-app] .stage > .device { position: relative; top: 0; }
html[data-app] .device { width: 100%; max-width: 460px; height: 100dvh; border-radius: 0; padding: 0; background: #F6F0E6; box-shadow: none; }
html[data-app] .screen { width: 100%; height: 100dvh; border-radius: 0; }
#welcome { display: none; }
/* laptops and big tablets: a welcome panel beside the app */
@media (min-width: 960px) {
  html[data-app] .stage { justify-content: flex-start; }
  html[data-app] #welcome { display: flex; }
  html[data-app] .device { flex: 0 0 460px; box-shadow: -30px 0 60px -30px rgba(0,0,0,.55); }
}
#welcome { flex: 1; min-width: 0; position: relative; overflow: hidden; color: #F6EEDF; flex-direction: column; justify-content: space-between; padding: 56px 64px 40px; font-family: Inter, system-ui, sans-serif; }
#welcome .bg { position: absolute; inset: 0; background: url(brand/welcome.webp) 30% 45% / cover no-repeat; transform: scale(1.06); filter: blur(3px) saturate(1.05); }
#welcome .shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(23,16,12,.92) 0%, rgba(23,16,12,.78) 45%, rgba(23,16,12,.55) 100%), linear-gradient(0deg, rgba(23,16,12,.85), transparent 45%); }
#welcome > * { position: relative; }
#welcome .eyebrow { font-size: 12px; font-weight: 700; letter-spacing: 2.4px; color: #E2C27E; text-transform: uppercase; }
#welcome h1 { margin: 18px 0 0; font-family: Fraunces, Georgia, serif; font-weight: 400; font-size: clamp(44px, 4.6vw, 72px); line-height: 1.02; letter-spacing: -1.5px; max-width: 15ch; }
#welcome h1 em { font-style: italic; color: #E9B98B; }
#welcome p.lead { margin: 22px 0 0; font-size: 18px; line-height: 1.6; color: rgba(246,238,223,.82); max-width: 34rem; }
#welcome .rule { height: 1px; background: linear-gradient(90deg, rgba(226,194,126,.6), transparent); margin: 34px 0 26px; max-width: 30rem; }
#welcome .cafes { display: flex; gap: 34px; flex-wrap: wrap; }
#welcome .cafes b { display: block; font-family: Fraunces, Georgia, serif; font-weight: 500; font-size: 19px; color: #F6EEDF; }
#welcome .cafes span { font-size: 13.5px; color: rgba(246,238,223,.66); }
#welcome .keys { margin-top: 30px; display: flex; flex-direction: column; gap: 12px; max-width: 34rem; }
#welcome .keys .row { display: flex; gap: 10px; flex-wrap: wrap; }
#welcome .key { display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 14px 0 6px; border-radius: 17px; font-size: 13px; font-weight: 700; letter-spacing: .3px; }
#welcome .key i { width: 22px; height: 22px; border-radius: 11px; display: inline-block; background: rgba(255,248,238,.18); }
#welcome .k-copper { background: linear-gradient(135deg,#7A3F22,#B86B43 48%,#8A4B2A); color: #FFF6EC; }
#welcome .k-brass { background: linear-gradient(135deg,#5E4519,#A27E35 48%,#6E521F); color: #FFF8EA; }
#welcome .k-gold { background: linear-gradient(135deg,#17100C,#2B1D16 55%,#3B2A1D); color: #F6E7C4; box-shadow: inset 0 0 0 1px rgba(232,199,122,.6); }
#welcome .keys small { font-size: 14px; line-height: 1.55; color: rgba(246,238,223,.76); }
#welcome footer { display: flex; justify-content: space-between; gap: 24px; align-items: flex-end; font-size: 13px; color: rgba(246,238,223,.6); }
#welcome footer b { color: #F6EEDF; font-weight: 600; }
@media (max-height: 760px) { #welcome { padding-top: 36px; } #welcome .keys { display: none; } }
</style>`;
const welcome = `<aside id="welcome" aria-label="About the Living Room">
  <div class="bg" aria-hidden="true"></div><div class="shade" aria-hidden="true"></div>
  <div>
    <span style="display:inline-flex;width:96px;height:96px;border-radius:48px;background:#F6F0E6;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.35)"><img src="brand/logo-clear.png" alt="Living Room Coffeehouse" width="72" height="68" style="display:block"></span>
    <div class="eyebrow" style="margin-top:34px">San Diego · since 1991</div>
    <h1>Your table at the <em>Living Room</em> is waiting.</h1>
    <p class="lead">A European café with a Californian flair. Order ahead for pickup, sit down and order from your table, or have it brought to your door.</p>
    <div class="rule"></div>
    <div class="cafes"><div><b>College Area</b><span>by SDSU · El Cajon Blvd</span></div><div><b>La Jolla</b><span>Prospect Street</span></div><div><b>Rancho San Diego</b><span>Jamacha Road</span></div></div>
    <div class="keys"><div class="row"><span class="key k-copper"><i></i>Copper Key</span><span class="key k-brass"><i></i>Brass Key</span><span class="key k-gold"><i></i>Gold Key</span></div>
      <small>House Key Rewards: points on every order, a drink on your birthday, and at Gold Key, your own mug on the shelf.</small></div>
  </div>
  <footer><span><b>Best on your phone.</b> Open this page on your phone and add it to your Home Screen.</span><span>Concept · not the official Living Room app</span></footer>
</aside>`;
let app = src.replace('<html', '<html data-app').replace('</head>', head + '\n</head>');
if (!app.includes('<div class="stage">')) throw new Error('mockup changed: <div class="stage"> not found');
app = app.replace('<div class="stage">', '<div class="stage">\n' + welcome);
fs.writeFileSync(path.join(out, 'index.html'), app);
fs.writeFileSync(path.join(out, '404.html'), app);

// ---- the pitch mockup (site/demo/index.html): unchanged, reading files from the folder above
fs.writeFileSync(path.join(out, 'demo/index.html'), src.replace('<head>', '<head>\n<base href="../">'));
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('web app built: site/ (app) and site/demo/ (pitch mockup)');
