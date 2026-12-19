import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const dist = 'dist/website/browser';
const pages = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('index.html'));
assert.equal(pages.length, 26);
const titles = new Set();
for (const file of pages) {
  const html = readFileSync(join(dist, file), 'utf8');
  const lang = file.startsWith('ja/') ? 'ja' : 'en';
  assert.match(html, new RegExp(`<html[^>]* lang="${lang}"`), file);
  assert.match(html.replace(/<!--.*?-->/g, ''), /<h1[^>]*>[^<]+/, file);
  assert.doesNotMatch(html, /\[\[|\/Users\/|\/private\/tmp\//, file);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert(title && !titles.has(title), file);
  titles.add(title);
  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const target = join(dist, link);
    assert(existsSync(target), file + ' → ' + link);
    if (!link.includes('.')) assert(existsSync(join(target, 'index.html')), link);
  }
}
console.log('26 prerendered pages, language tags, titles and local links OK');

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
