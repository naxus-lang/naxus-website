import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Both harnesses write only fixed language names, route names and numbers.
function readSamples(name) {
  const [header, ...rows] = readFileSync(`public/benchmarks/${name}.csv`, 'utf8').trim().split(/\r?\n/);
  const fields = header.split(',');
  return rows.map((line) => {
    const values = line.split(',');
    assert.equal(values.length, fields.length, name);
    return Object.fromEntries(fields.map((field, index) => [field, values[index]]));
  });
}

function median(rows, field) {
  const values = rows.map((row) => Number(row[field])).sort((a, b) => a - b);
  assert(
    values.every((value) => Number.isFinite(value) && value > 0),
    field,
  );
  const mid = Math.floor(values.length / 2);
  return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
}

function summarize(kind, sizes, fields, runs, languages) {
  const rows = readSamples(kind);
  const dimension = kind === 'http' ? 'clients' : 'files';
  assert.equal(rows.length, sizes.length * runs * languages.length);
  if (kind === 'http') assert(rows.every((row) => row.route === 'health' && row.errors === '0'));
  return sizes.map((size) => {
    const group = rows.filter((row) => Number(row[dimension]) === size);
    if (kind === 'build') assert.equal(new Set(group.map((row) => row.output)).size, 1);
    return {
      size,
      rows: languages.map((language) => {
        const samples = group.filter((row) => row.language === language);
        assert.deepEqual(
          samples.map((s) => Number(s.run)),
          Array.from({ length: runs }, (_, i) => i + 1),
        );
        return { language, values: fields.map((field) => median(samples, field)) };
      }),
    };
  });
}

export function benchmarks() {
  return {
    http: summarize('http', [32, 128], ['req_s', 'p99_us', 'rss_MiB'], 5, [
      'Naxus',
      'C++',
      'Rust',
      'Go',
      'C#',
      'TypeScript',
    ]),
    build: summarize('build', [100, 1000], ['build_ms', 'process_ms', 'binary_bytes'], 10, [
      'Naxus',
      'C',
      'C++',
      'Rust',
      'Go',
    ]),
  };
}
