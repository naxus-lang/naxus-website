import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const dist = 'dist/website/browser';
const pages = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('index.html'));
assert.equal(pages.length, 26);
const titles = new Set();
const origin = 'https://naxus-lang.org';
for (const lang of ['en', 'ja']) {
  const png = readFileSync(join(dist, `naxus-${lang}.png`));
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert(png.length < 5_000_000);
}
for (const file of pages) {
  const html = readFileSync(join(dist, file), 'utf8');
  const lang = file.startsWith('ja/') ? 'ja' : 'en';
  assert.match(html, new RegExp(`<html[^>]* lang="${lang}"`), file);
  assert.match(html.replace(/<!--.*?-->/g, ''), /<h1[^>]*>[^<]+/, file);
  assert.doesNotMatch(html, /\[\[|\/Users\/|\/private\/tmp\//, file);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert(title && !titles.has(title), file);
  titles.add(title);
  // Link crawlers must be able to read every tag without running Angular.
  const tags = html.split('</head>')[0].match(/<meta\b[^>]*>/g) ?? [];
  const meta = (key) => {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    const matches = tags.filter((tag) => tag.includes(`${attr}="${key}"`));
    assert.equal(matches.length, 1, file + ' ' + key);
    const value = matches[0].match(/content="([^"]+)"/)?.[1];
    assert(value, file + ' ' + key);
    return value;
  };
  assert.equal(meta('og:url'), origin + '/' + file.replace(/\/?index\.html$/, ''));
  assert.equal(meta('og:locale'), lang === 'ja' ? 'ja_JP' : 'en_US');
  assert.equal(meta('twitter:card'), 'summary_large_image');
  for (const prefix of ['og', 'twitter']) {
    assert.equal(meta(prefix + ':title'), title);
    assert.equal(meta(prefix + ':description'), meta('description'));
    assert.equal(meta(prefix + ':image'), `${origin}/naxus-${lang}.png`);
  }
  assert.equal(meta('og:image:alt'), meta('twitter:image:alt'));
  assert.equal(meta('og:image:type'), 'image/png');
  assert.equal(meta('og:image:width'), '1200');
  assert.equal(meta('og:image:height'), '630');
  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const target = join(dist, link);
    assert(existsSync(target), file + ' → ' + link);
    if (!link.includes('.')) assert(existsSync(join(target, 'index.html')), link);
  }
}
console.log('26 prerendered pages, language tags, titles, social cards and local links OK');

// Keep all notices inside the directory served by the static host.
const notices = [
  'LICENSE',
  'dist/website/3rdpartylicenses.txt',
  'node_modules/@fontsource-variable/space-grotesk/LICENSE',
  'node_modules/@fontsource/ibm-plex-mono/LICENSE',
];
writeFileSync(
  join(dist, 'licenses.txt'),
  notices.map((path) => path + '\n\n' + readFileSync(path, 'utf8')).join('\n\n'),
);
