import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { pages } from './generated';

// Strip code highlighting once so tokens like this.greeting stay searchable.
const searchIndex = pages.map((page) => ({
  page,
  text: [
    page.title,
    page.slug,
    page.summary,
    page.html
      .replace(/<[^>]+>/g, '')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&amp;', '&'),
  ]
    .join(' ')
    .toLowerCase(),
}));

export type Locale = 'en' | 'ja';
export type Panel = 'search' | 'menu' | 'language' | null;
export type Suite = 'http' | 'build';
interface ChartOptions {
  size: number;
  metric: number;
}
export class SelectBenchmark {
  static readonly type = '[Benchmarks] Select';
  constructor(
    public suite: Suite,
    public changes: Partial<ChartOptions>,
  ) {}
}
interface Model {
  benchmarks: Record<Suite, ChartOptions>;
  panel: Panel;
  example: number;
  query: string;
  light: boolean;
}
export class SelectExample {
  static readonly type = '[Examples] Select';
  constructor(public index: number) {}
}
export class OpenPanel {
  static readonly type = '[Navigation] Open panel';
  constructor(public value: Panel) {}
}
export class FilterDocs {
  static readonly type = '[Search] Filter';
  constructor(public query: string) {}
}
export class SetLight {
  static readonly type = '[Appearance] Set light';
  constructor(public value: boolean) {}
}

@State<Model>({
  name: 'website',
  defaults: {
    benchmarks: { http: { size: 1, metric: 0 }, build: { size: 1, metric: 0 } },
    panel: null,
    example: 0,
    query: '',
    light: false,
  },
})
@Injectable()
export class SiteState {
  @Selector() static benchmarks(s: Model) {
    return s.benchmarks;
  }
  @Selector() static panel(s: Model) {
    return s.panel;
  }
  @Selector() static light(s: Model) {
    return s.light;
  }
  @Selector() static example(s: Model) {
    return s.example;
  }
  @Selector() static results(s: Model) {
    const words = s.query.trim().toLowerCase().split(/\s+/);
    return searchIndex
      .filter(({ text }) => words.every((term) => text.includes(term)))
      .map(({ page }) => page)
      .sort(
        (a, b) =>
          Number(b.title.toLowerCase().includes(words[0])) -
          Number(a.title.toLowerCase().includes(words[0])),
      );
  }
  @Action(SelectBenchmark) benchmark(ctx: StateContext<Model>, { suite, changes }: SelectBenchmark) {
    const { benchmarks } = ctx.getState();
    ctx.patchState({ benchmarks: { ...benchmarks, [suite]: { ...benchmarks[suite], ...changes } } });
  }
  @Action(SelectExample) select(ctx: StateContext<Model>, { index }: SelectExample) {
    ctx.patchState({ example: index });
  }
  @Action(OpenPanel) open(ctx: StateContext<Model>, { value }: OpenPanel) {
    ctx.patchState({ panel: value, query: '' });
  }
  @Action(FilterDocs) search(ctx: StateContext<Model>, { query }: FilterDocs) {
    ctx.patchState({ query });
  }
  @Action(SetLight) theme(ctx: StateContext<Model>, { value }: SetLight) {
    ctx.patchState({ light: value });
  }
}
