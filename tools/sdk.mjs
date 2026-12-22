import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { samples } from '../src/samples.ts';
const sdk = process.env.NAXUS_BIN ? resolve(process.env.NAXUS_BIN) : 'naxus';
const root = mkdtempSync(join(tmpdir(), 'naxus-site-'));
const run = (cwd, ...args) => execFileSync(sdk, args, { cwd, encoding: 'utf8', timeout: 60000 }).trim();
try {
  const release = JSON.parse(readFileSync('content/site.json', 'utf8'));
  assert.equal(run(root, '--version'), 'naxus ' + release.version + ' (self-hosted)');
  run(root, 'new', 'hello');
  run(root, 'new', 'my-api', '--template', 'http');
  const hello = join(root, 'hello'),
    api = join(root, 'my-api');
  assert.match(run(hello, 'test', '--all'), /2 passed/);
  assert.match(run(api, 'test', '--all'), /2 passed/);
  for (const sample of samples) {
    if (sample.slug === 'http' || sample.slug === 'testing') {
      assert.equal(readFileSync(join(api, 'src', sample.file), 'utf8').trim(), sample.text);
    } else {
      writeFileSync(join(hello, 'src/main.nx'), sample.text);
      run(hello, 'check');
      assert.equal(run(hello, 'run'), sample.output);
    }
  }
  console.log('SDK version, five homepage samples, HTTP spec and unit tests OK');
} finally {
  rmSync(root, { recursive: true, force: true });
}
