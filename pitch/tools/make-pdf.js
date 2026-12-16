// สร้าง pitch/slides.pdf จาก pitch/slides.html: 1 แผ่นต่อ 1 หน้า ขนาด 1920×1080 ข้อความเป็นเวกเตอร์ (เลือก/ค้นหาได้)
// ใช้: node pitch/tools/make-pdf.js   (ต้องมี Playwright และ pdfunite)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const { execFileSync } = require('child_process');
(async () => {
  const pitch = path.resolve(__dirname, '..');
  const url = 'file://' + path.join(pitch, 'slides.html');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'slides-pdf-'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
  await page.emulateMedia({ media: 'screen', reducedMotion: 'reduce' });
  const parts = [];
  for (let n = 1; n <= 6; n++) {
    await page.goto(url + '#' + n);
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every(i => i.complete));
    await page.waitForTimeout(1200); // ให้ทุกชิ้นอยู่ตำแหน่งสุดท้าย
    await page.addStyleTag({ content: 'html,body{width:1920px!important;height:1080px!important;margin:0!important;overflow:hidden!important}' +
      '#stage{left:0!important;top:0!important;transform:none!important}#bg{transition:none!important}' });
    const f = path.join(tmp, n + '.pdf');
    await page.pdf({ path: f, width: '1920px', height: '1080px', printBackground: true, pageRanges: '1',
                     margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    parts.push(f);
  }
  await browser.close();
  const out = path.join(pitch, 'slides.pdf');
  execFileSync('pdfunite', [...parts, out]);
  console.log('wrote', out);
})();
