// Run after deployment on an Apple Silicon Mac. Never execute shell text from the website.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';

const site = JSON.parse(readFileSync('content/site.json', 'utf8'));
assert.equal(site.published, true, 'A published SDK is required');
assert.match(site.version, /^\d+\.\d+\.\d+-alpha\.\d+$/);
assert.match(site.extension, /^\d+\.\d+\.\d+$/);
for (const digest of [site.sha256, site.vsixSha256]) assert.match(digest, /^[a-f0-9]{64}$/);
const repo = 'naxus-lang/naxus';
const tool = `github:${repo}@${site.version}`;
const base = `https://github.com/${repo}/releases/download/v${site.version}`;
const vsix = `${base}/naxus-${site.extension}.vsix`;
const archive = `${base}/naxus-${site.version}-macos-arm64.tar.gz`;
const mise = execFileSync('/usr/bin/which', ['mise'], { encoding: 'utf8' }).trim();
const home = realpathSync(mkdtempSync(join(tmpdir(), 'naxus-published-')));
const env = {
  HOME: home,
  TMPDIR: home,
  PATH: '/usr/bin:/bin:/usr/sbin:/sbin',
  MISE_CONFIG_DIR: join(home, 'config'),
  MISE_DATA_DIR: join(home, 'data'),
  MISE_CACHE_DIR: join(home, 'cache'),
  MISE_STATE_DIR: join(home, 'state'),
  MISE_NOT_FOUND_AUTO_INSTALL: '0',
};
const get = (url) =>
  execFileSync('curl', ['-q', '-fsSL', '--proto', '=https', '--max-time', '60', url], {
    cwd: home,
    env,
    maxBuffer: 40_000_000,
  });
const run = (...args) =>
  execFileSync(mise, args, { cwd: home, env, encoding: 'utf8', timeout: 180000 }).trim();
try {
  for (const prefix of ['', '/ja']) {
    const url = `https://naxus-lang.org${prefix}/docs/start`;
    const html = get(url).toString();
    const install = html
      .match(/<pre[^>]*>([\s\S]*?)<\/pre>/)?.[1]
      .replace(/<[^>]+>/g, '')
      .trim();
    assert.equal(install, `mise use -g ${tool}`, url);
    assert(html.includes(`href="${vsix}"`) && html.includes(site.vsixSha256), url);
    const releases = get(`https://naxus-lang.org${prefix}/releases`).toString();
    assert(releases.includes(`href="${archive}"`) && releases.includes(site.sha256), url);
  }
  assert.equal(createHash('sha256').update(get(archive)).digest('hex'), site.sha256);
  assert.equal(createHash('sha256').update(get(vsix)).digest('hex'), site.vsixSha256);
  run('use', '-g', tool);
  const nx = realpathSync(run('which', 'naxus'));
  assert(nx.startsWith(env.MISE_DATA_DIR + sep));
  assert.equal(run('exec', '--', 'naxus-lsp', '--version'), 'naxus-lsp ' + site.version);
  assert.match(run('exec', '--', 'naxus', 'doctor'), /doctor: OK/);
  execFileSync(process.execPath, ['tools/sdk.mjs'], {
    env: { ...env, NAXUS_BIN: nx },
    stdio: 'inherit',
  });
  console.log('Live English/Japanese installation, VSIX, mise, LSP and doctor OK');
} finally {
  rmSync(home, { recursive: true, force: true });
}
