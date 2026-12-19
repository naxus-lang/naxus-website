import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { renderMarkdown } from './markdown.mjs';
import { benchmarks } from './benchmarks.mjs';
import { ribbon } from './ribbon.mjs';
const read = (path) => readFileSync(path, 'utf8');
const files = (lang) =>
  readdirSync('content/' + lang)
    .filter((p) => p.endsWith('.md'))
    .sort();
test('translation parity and command examples', () => {
  assert.deepEqual(files('en'), files('ja'));
  for (const name of files('en')) {
    const snippets = (lang) =>
      Array.from(read(`content/${lang}/${name}`).matchAll(/```[\s\S]+?```/g), (m) => m[0]);
    assert.deepEqual(snippets('en'), snippets('ja'), name);
  }
});
test('brand illustration is self-contained and deterministic', () => {
  assert.equal(ribbon(), ribbon());
  assert.doesNotMatch(ribbon(), /NaN|undefined|<script|href="https?:/);
});
test('code fences keep the original text and escape markup inside colored tokens', () => {
  const source = 'class App {\n  run() { return "<script> & </script>"; } // <b>\n}';
  const html = renderMarkdown(['```nx', source, '```'].join('\n'));
  assert.match(html, /<span class="key">class<\/span>/);
  assert.match(html, /<span class="fn">run<\/span>/);
  assert.doesNotMatch(html, /<script>|<b>/);
  assert.equal(
    html
      .replace(/<[^>]*>/g, '')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&amp;', '&')
      .trim(),
    source,
  );
  assert.match(renderMarkdown('```toml\n[build.release]\n```'), /class="type"/);
  assert.match(renderMarkdown('```sh\nnaxus test --all\n```'), /class="key">--all/);
});
test('measurements use the median of each metric and workload', () => {
  const { http, build } = benchmarks();
  assert.equal(http[1].size, 128);
  assert.deepEqual(
    http[1].rows.find((row) => row.language === 'Naxus').values,
    [215380.17, 1034.75, 2.55],
  );
  assert.equal(build[0].size, 100);
  assert.equal(build[0].rows.find((row) => row.language === 'C').values[0].toFixed(2), '45.52');
});
