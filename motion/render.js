// Render a motion-*.html clip to MP4 (1920×1080, 30 fps, H.264) frame by frame.
// Usage: node render.js [name] [fps]   e.g. node render.js motion-56-62   (default: motion-0-12)
// Requires: Playwright (Chromium) + ffmpeg on PATH.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

const NAME = (process.argv[2] || 'motion-0-12').replace(/\.(html|mp4)$/, '');
const FPS = Number(process.argv[3] || 30);
const OUT = path.join(__dirname, NAME + '.mp4');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, NAME + '.html') + '?render=1');
  await page.evaluate(() => document.fonts.ready);
  const [font, sample] = await page.evaluate(() => window.FONT_CHECK || ['700 80px Sarabun', 'ชุมชน']);
  await page.evaluate(([f, s]) => document.fonts.load(f, s), [font, sample]);
  const ok = await page.evaluate(([f, s]) => document.fonts.check(f, s), [font, sample]);
  if (!ok) throw new Error('font did not load: ' + font);
  await page.waitForFunction(() => !window.imagesSettled || window.imagesSettled());
  const duration = await page.evaluate(() => window.DURATION);
  const total = Math.round(duration * FPS);

  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'slow', '-movflags', '+faststart', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });

  for (let i = 0; i < total; i++) {
    await page.evaluate(t => window.seek(t), i / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
  await browser.close();
  console.log(`wrote ${OUT} (${total} frames @ ${FPS} fps)`);
})().catch(e => { console.error(e); process.exit(1); });
