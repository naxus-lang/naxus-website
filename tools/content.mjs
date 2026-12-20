import { readFileSync, writeFileSync } from 'node:fs';
import { renderMarkdown } from './markdown.mjs';
import { benchmarks } from './benchmarks.mjs';
import { ribbon } from './ribbon.mjs';

const read = (path) => readFileSync(path, 'utf8');
const site = JSON.parse(read('content/site.json'));
const repo = 'naxus-lang/naxus-compiler';
if (!/^\d+\.\d+\.\d+-(alpha|preview)\.\d+$/.test(site.version)) throw Error('Invalid SDK version');
if (!/^\d+\.\d+\.\d+$/.test(site.extension)) throw Error('Invalid extension version');
const archive = `naxus-${site.version}-macos-arm64.tar.gz`;
const vsix = `naxus-${site.extension}.vsix`;
const base = `https://github.com/${repo}/releases/download/v${site.version}`;
if (site.published && ![site.sha256, site.vsixSha256].every((x) => /^[a-f0-9]{64}$/.test(x)))
  throw Error('Release checksums required');
const install = site.published
  ? `mise use -g "github:${repo}[bin_path=bin,prerelease=true,asset_pattern=${archive},checksum=sha256:${site.sha256}]@${site.version}"`
  : `version=${site.version}
archive="$PWD/${archive}"
shasum -a 256 -c "$archive.sha256" &&
  digest=$(cut -d' ' -f1 "$archive.sha256") &&
  mise use -g "http:naxus[url=file://$archive,bin_path=bin,checksum=sha256:$digest]@$version"`;
const pages = [];
const slugs = [
  'start',
  'language',
  'di',
  'memory',
  'async',
  'http',
  'database',
  'testing',
  'cli',
  'examples',
  'benchmarks',
  'releases',
];
for (const lang of ['en', 'ja']) {
  const prefix = lang === 'ja' ? '/ja' : '';
  for (const slug of slugs) {
    const md = read(`content/${lang}/${slug}.md`)
      .replaceAll('[[version]]', site.version)
      .replaceAll('[[install]]', install)
      .replaceAll('[[vsix]]', vsix)
      .replaceAll('[[archive]]', archive)
      .replaceAll(
        '[[release]]',
        site.published
          ? `[v${site.version}](https://github.com/${repo}/releases/tag/v${site.version})`
          : lang === 'en'
            ? 'Local build · unpublished'
            : 'ローカル版・未公開',
      )
      .replaceAll(
        '[[help]]',
        site.published
          ? ''
          : lang === 'en'
            ? '**This build is not published.** Start in the local `out/dist` folder with the verified SDK and checksum. See the local build instructions below to create them.'
            : '**このビルドは未公開です。** 検証済みの SDK と SHA-256 ファイルのあるローカルの out/dist で実行します。作成方法は下記のローカルビルド手順を参照してください。',
      )
      .replaceAll(
        '[[download]]',
        site.published ? `[${vsix}](${base}/${vsix}) · SHA-256 ${site.vsixSha256}` : vsix,
      )
      .replaceAll('](/', '](' + prefix + '/');
    const [title, summary, ...body] = md.trim().split('\n');
    const html = renderMarkdown(body.join('\n'));
    if (/\[\[|\bundefined\b/.test(html)) throw Error(slug);
    const installAt =
      slug === 'start' && site.published
        ? html.indexOf(renderMarkdown(['```sh', install, '```'].join('\n')))
        : -1;
    if (slug === 'start' && site.published && installAt < 0) throw Error('Missing SDK command');
    pages.push({
      slug,
      lang,
      title,
      summary,
      html,
      installAt,
      path: prefix + (slugs.indexOf(slug) < 9 ? '/docs/' : '/') + slug,
    });
  }
}
writeFileSync(
  'src/generated.ts',
  `// Generated from content/ by tools/content.mjs.\nexport const site = ${JSON.stringify(site)};\nexport const install = ${JSON.stringify(install)};\nexport const measurements = ${JSON.stringify(benchmarks())};\nexport const pages = ${JSON.stringify(pages)};\n`,
);
writeFileSync('public/ribbon.svg', ribbon());
