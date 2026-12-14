/** Build the proposal with the site's own text, SVG portraits and canvas. */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const file = path.join(root, 'output/pdf/the-seventh-tide.pdf');

async function print() {
  const defaultPath = fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || defaultPath });
  try {
    const page = await browser.newPage({
      viewport: { width: 1536, height: 960 },
      deviceScaleFactor: 1.5,
      reducedMotion: 'reduce',
    });
    // An offline, empty stage uses exactly the site's canvas rendering code.
    await page.route(/^https?:/, route => route.abort());
    page.on('pageerror', error => console.warn(error.message));
    await page.setContent('<main><div><canvas id="art"></canvas><canvas id="spray"></canvas></div></main>');
    await page.addScriptTag({content:read('data.js')});
    await page.addScriptTag({content:read('art.js')});
    const content = await page.evaluate(() => ({
      proposal: window.TIDE,
      cover: document.querySelector('#art').toDataURL('image/jpeg', .96)
    }));
    if (!content.proposal || content.cover.length < 10000) throw new Error('Could not load the proposal or the cover art.');
    content.mark = read('assets/mark.svg');
    content.portraits = content.proposal.players.map((_, i) =>
      'data:image/svg+xml;base64,' + Buffer.from(read('assets/p' + (i+1) + '.svg')).toString('base64'));

    // Rasterize only the code-drawn seascape and the very dense portrait meshes.
    // Keep the typography and chapter plates as searchable text and vector art.
    content.portraits = await page.evaluate(async sources => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1500;
      const pen = canvas.getContext('2d', { alpha: false });
      const images = [];
      for (const source of sources) {
        const image = new Image();
        image.src = source;
        await image.decode();
        pen.drawImage(image, 0, 0, canvas.width, canvas.height);
        images.push(canvas.toDataURL('image/jpeg', .96));
      }
      return images;
    }, content.portraits);

    await page.setContent(read('tools/print.html')
      .replace('<link rel="stylesheet" href="print.css">', '<style>' + read('tools/print.css') + '</style>')
      .replace('<script src="plates.js"></script>', '<script>' + read('tools/plates.js') + '</script>'));
    await page.emulateMedia({ media: 'print' });
    const { errors, pages } = await page.evaluate(data => window.compose(data), content);
    if (errors.length) throw new Error('Unable to lay out the following pages: ' + errors.join(', '));

    fs.mkdirSync(path.dirname(file), { recursive: true });
    await page.pdf({
      path: file, printBackground: true, preferCSSPageSize: true,
      tagged: true, outline: true,
    });
    console.log('Printed %d pages (%d kB) to %s', pages, Math.round(fs.statSync(file).size / 1024), file);
  } finally {
    await browser.close();
  }
}

print().catch(error => { console.error(error); process.exitCode = 1; });

