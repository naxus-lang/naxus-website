import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import assert from 'node:assert/strict';

const directory = 'dist/website/browser';
const site = JSON.parse(await readFile('content/site.json', 'utf8'));
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = join(directory, path, extname(path) ? '' : 'index.html');
  try {
    const contents = await readFile(file);
    res.writeHead(200, {
      'Content-Type':
        {
          '.html': 'text/html; charset=utf-8',
          '.js': 'application/javascript',
          '.css': 'text/css',
          '.woff2': 'font/woff2',
          '.svg': 'image/svg+xml',
          '.png': 'image/png',
          '.csv': 'text/csv',
        }[extname(file)] || 'application/octet-stream',
    });
    res.end(contents);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const url = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch(
  existsSync('/Applications/Google Chrome.app') ? { channel: 'chrome' } : {},
);
const errors = [];
try {
  const ctx = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (!r.ok()) errors.push([r.status(), r.url()]);
  });
  const waitForGuide = async (path) => {
    await page.waitForURL(url + path);
    // Angular updates the URL before rendering the new guide and its navigation.
    await page.locator(`aside a[aria-current="page"][href="${path}"]`).waitFor();
    assert.equal(
      await page.locator('meta[property="og:url"]').getAttribute('content'),
      'https://naxus-lang.org' + path,
    );
    assert.equal(
      await page.locator('meta[name="twitter:title"]').getAttribute('content'),
      await page.title(),
    );
  };
  for (const [label, width, height] of [
    ['desktop', 1440, 1020],
    ['mobile', 390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    if (process.env.SHOTS)
      await page.screenshot({ path: join(process.env.SHOTS, label + '.png'), fullPage: true });
    const fit = async () =>
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await fit();
    const checkColors = async (language, classes) => {
      const block = page.locator('.prose .language-' + language).first();
      const colors = await Promise.all(
        classes.map((name) =>
          block
            .locator('.' + name)
            .first()
            .evaluate((el) => getComputedStyle(el).color),
        ),
      );
      assert.equal(new Set(colors).size, classes.length, language);
    };
    const checkInstall = async (label) => {
      if (!site.published) return;
      const block = page.locator('.prose pre').first();
      const command = (await block.textContent()).trim();
      assert(command.startsWith('mise use -g "github:naxus-lang/naxus-compiler['));
      assert(command.endsWith(`checksum=sha256:${site.sha256}]@${site.version}"`));
      assert(await block.evaluate((el) => el.scrollWidth <= el.clientWidth));
      await page.getByRole('button', { name: label }).click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
      await fit();
    };
    await page.getByRole('button', { name: 'HTTP API', exact: true }).click();
    await page.locator('.editor').getByText('health-controller.nx', { exact: true }).waitFor();
    await page.locator('.copy').click();
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /class HealthController/);
    await page.locator('.search').click();
    await page.locator('dialog input').fill('PostgreSQL');
    await page.locator('.matches a').first().filter({ hasText: 'PostgreSQL' }).waitFor();
    await page.keyboard.press('Enter');
    await waitForGuide('/docs/database');
    const englishDI = 'DI (Dependency Injection)';
    const japaneseDI = 'DI（依存性注入）';
    assert.deepEqual((await page.locator('aside a').allInnerTexts()).slice(0, 3), [
      'Get started',
      'Language basics',
      englishDI,
    ]);
    await page.locator('.language button').click();
    await page.getByRole('link', { name: '日本語' }).click();
    await waitForGuide('/ja/docs/database');
    assert.equal(await page.locator('html').getAttribute('lang'), 'ja');
    await page.getByRole('button', { name: 'テーマ切り替え' }).click();
    await checkColors('toml', ['lit', 'fn']);
    await page.goto(url + '/ja', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    if (process.env.SHOTS)
      await page.screenshot({ path: join(process.env.SHOTS, label + 'ja.png'), fullPage: true });
    await page.getByRole('button', { name: 'テーマ切り替え' }).click();
    if (width < 720) await page.locator('.hamburger').click();
    await page.locator('nav').getByRole('link', { name: 'ドキュメント', exact: true }).click();
    await waitForGuide('/ja/docs/start');
    await checkInstall('コマンドをコピー');
    assert.deepEqual((await page.locator('aside a').allInnerTexts()).slice(0, 3), [
      'はじめに',
      '言語の基本',
      japaneseDI,
    ]);
    assert.equal(await page.locator('.next strong').innerText(), '言語の基本');
    await fit();
    if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, label + 'docs.png') });
    await page.locator('.next').click();
    await waitForGuide('/ja/docs/language');
    assert.equal(await page.locator('.next strong').innerText(), japaneseDI);
    assert.equal(await page.locator('.next').getAttribute('href'), '/ja/docs/di');
    const search = async (query, path, part = 'strong') => {
      await page.locator('.search').click();
      await page.locator('dialog input').fill(query);
      await page.locator(`.matches a[href="${path}"] ${part}`).click();
      if (path.includes('/docs/')) await waitForGuide(path);
      else await page.waitForURL(url + path);
      await page.locator('dialog').waitFor({ state: 'hidden' });
    };
    await search('HTTP', '/ja/docs/http', 'small');
    await page.getByRole('heading', { name: 'HTTP API', exact: true }).waitFor();
    assert(
      await page.locator('aside a[aria-current="page"]').evaluate((link) => {
        const { left, right } = link.getBoundingClientRect();
        return left >= 0 && right <= innerWidth;
      }),
    );
    await checkColors('sh', ['fn', 'key', 'type']);
    await search('HTTP', '/ja/docs/http');
    await search('this.greeting', '/ja/docs/di');
    await checkColors('nx', ['fn', 'key', 'type', 'lit']);
    assert.equal(await page.locator('.next').getAttribute('href'), '/ja/docs/memory');
    if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, label + 'code.png') });
    await search('ベンチマーク', '/ja/benchmarks');
    const http = page.locator('.chart.http');
    const build = page.locator('.chart.build');
    await http.locator('li').first().waitFor();
    assert.equal(await http.locator('li').count(), 6);
    assert.equal(await build.locator('li').count(), 5);
    await http
      .locator('.naxus .value')
      .filter({ hasText: /215,380 req\/s/ })
      .waitFor();
    await build
      .locator('.naxus .value')
      .filter({ hasText: /108\.10 ms/ })
      .waitFor();
    await fit();
    if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, label + 'bench.png') });
    await http.getByText('32 接続', { exact: true }).click();
    await http
      .locator('.naxus .value')
      .filter({ hasText: /195,179 req\/s/ })
      .waitFor();
    await http.getByText('応答時間 p99').click();
    await http
      .locator('.naxus .value')
      .filter({ hasText: /0\.351 ms/ })
      .waitFor();
    await http.getByText('メモリ RSS').click();
    await http
      .locator('.naxus .value')
      .filter({ hasText: /2\.25 MiB/ })
      .waitFor();
    await build.getByText('100 ファイル', { exact: true }).click();
    await build
      .locator('.naxus .value')
      .filter({ hasText: /63\.69 ms/ })
      .waitFor();
    await build.getByText('実行時間', { exact: true }).click();
    await build
      .locator('.naxus .value')
      .filter({ hasText: /3\.76 ms/ })
      .waitFor();
    await build.getByText('ファイルサイズ', { exact: true }).click();
    await build
      .locator('.naxus .value')
      .filter({ hasText: /33\.4 KiB/ })
      .waitFor();
    await fit();
    await page.goBack();
    await waitForGuide('/ja/docs/di');
    await page.getByRole('heading', { name: japaneseDI, exact: true }).waitFor();
    await search('リリース', '/ja/releases');
    await page.getByRole('heading', { name: 'リリース', exact: true }).waitFor();
    assert.doesNotMatch(await page.locator('article').innerText(), /既知の制限|256 接続/);
    await page.goto(url + '/releases');
    assert.doesNotMatch(await page.locator('article').innerText(), /Known limitations|256 connections/);
    await page.goto(url + '/docs/start', { waitUntil: 'networkidle' });
    await checkInstall('Copy command');
    await page.goto(url + '/benchmarks', { waitUntil: 'networkidle' });
    await http.getByText('32 clients', { exact: true }).click();
    await http
      .locator('.naxus .value')
      .filter({ hasText: /195,179 req\/s/ })
      .waitFor();
    await fit();
    console.log(
      label,
      'navigation, example, copy, search, locale, theme, code colors, charts, releases OK',
    );
  }
} finally {
  console.log('Browser errors', errors);
  await browser.close();
  server.close();
}
assert.deepEqual(errors, []);
