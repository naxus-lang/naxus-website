// Render the existing home page artwork once, outside the deployment build.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

const browser = await chromium.launch(
  existsSync('/Applications/Google Chrome.app') ? { channel: 'chrome' } : {},
);
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.route('**/*', (route) => {
    const { pathname } = new URL(route.request().url());
    const file = pathname === '/' || pathname === '/ja' ? join(pathname, 'index.html') : pathname;
    return route.fulfill({ path: join('dist/website/browser', file) });
  });
  for (const lang of ['en', 'ja']) {
    await page.goto('https://naxus-lang.org/' + (lang === 'ja' ? 'ja' : ''));
    await page.evaluate(() => {
      const brand = document.querySelector('header .brand');
      const heading = document.querySelector('.intro h1');
      const art = document.querySelector('.art');
      document.body.replaceChildren(brand, heading, art);
    });
    await page.addStyleTag({
      content: `
        body { height: 100vh; overflow: hidden; display: flex; flex-direction: column;
               align-items: flex-start; justify-content: center; padding-left: 70px; gap: 58px; }
        .brand { font-size: 78px; height: 1em; }
        h1 { position: relative; z-index: 1; font-size: 75px; margin: 0;
             letter-spacing: -.055em; line-height: 1.1; }
        html[lang=ja] h1 { font-size: 59px; letter-spacing: -.06em; line-height: 1.32; }
        .art { width: 622px; height: 93%; top: 3.5%; right: 3px; }
      `,
    });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `public/naxus-${lang}.png` });
  }
} finally {
  await browser.close();
}
