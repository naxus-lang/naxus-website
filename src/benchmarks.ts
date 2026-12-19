import { Component, computed, inject, input } from '@angular/core';
import { Store } from '@ngxs/store';
import { measurements } from './generated';
import { SelectBenchmark, SiteState, Suite } from './state';

@Component({
  selector: 'nx-benchmarks',
  templateUrl: './benchmarks.html',
  styleUrl: './benchmarks.scss',
})
export class Benchmarks {
  readonly ja = input.required<boolean>();
  private store = inject(Store);
  private selection = this.store.selectSignal(SiteState.benchmarks);

  readonly charts = computed(() => {
    const ja = this.ja();
    return (['http', 'build'] as const).map((id) => {
      const http = id === 'http';
      const { size, metric } = this.selection()[id];
      const data = measurements[id];
      const metrics = http
        ? [
            { label: ja ? '処理件数' : 'Throughput', unit: 'req/s', digits: 0, scale: 1 },
            { label: ja ? '応答時間 p99' : 'p99 latency', unit: 'ms', digits: 3, scale: 1000 },
            { label: ja ? 'メモリ RSS' : 'Peak RSS', unit: 'MiB', digits: 2, scale: 1 },
          ]
        : [
            { label: ja ? 'ビルド時間' : 'Build time', unit: 'ms', digits: 2, scale: 1 },
            { label: ja ? '実行時間' : 'Run time', unit: 'ms', digits: 2, scale: 1 },
            { label: ja ? 'ファイルサイズ' : 'Binary size', unit: 'KiB', digits: 1, scale: 1024 },
          ];
      const { digits, scale, unit } = metrics[metric];
      const format = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      });
      const higher = http && metric === 0;
      const values = data[size].rows.map((row) => ({
        language: row.language,
        value: row.values[metric],
      }));
      values.sort((a, b) => (higher ? b.value - a.value : a.value - b.value));
      const max = Math.max(...values.map((row) => row.value));
      return {
        id,
        size,
        metric,
        metrics,
        higher,
        title: http
          ? ja
            ? 'HTTP サーバー'
            : 'HTTP servers'
          : ja
            ? 'ビルドと実行'
            : 'Build and execution',
        sizes: data.map(
          (entry) =>
            entry.size.toLocaleString('en-US') +
            (http ? (ja ? ' 接続' : ' clients') : ja ? ' ファイル' : ' files'),
        ),
        note: http
          ? ja
            ? 'GET /api/health · 5 回の中央値'
            : 'GET /api/health · Median of 5 runs'
          : ja
            ? '整数演算 · 10 回の中央値'
            : 'Integer arithmetic · Median of 10 runs',
        rows: values.map(({ language, value }) => ({
          language,
          width: (value / max) * 100,
          text: format.format(value / scale) + ' ' + unit,
        })),
      };
    });
  });
  select(id: Suite, changes: SelectBenchmark['changes']) {
    this.store.dispatch(new SelectBenchmark(id, changes));
  }
}
