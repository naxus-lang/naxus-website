import {
  ApplicationConfig,
  Component,
  ElementRef,
  ViewChild,
  inject,
  afterNextRender,
  computed,
  signal,
  DOCUMENT,
} from '@angular/core';
import { provideClientHydration, withEventReplay, Title, Meta } from '@angular/platform-browser';
import { NgTemplateOutlet } from '@angular/common';
import {
  ActivatedRoute,
  Router,
  RouterOutlet,
  provideRouter,
  Routes,
  withInMemoryScrolling,
} from '@angular/router';
import { Store, provideStore } from '@ngxs/store';
import { SiteState, SelectExample, FilterDocs, OpenPanel, SetLight, Locale, Panel } from './state';
import { Benchmarks } from './benchmarks';
import { Icon } from './icons';
import { samples } from './samples';
import { tokens } from './highlight';
import { install, pages, site } from './generated';

@Component({
  selector: 'nx-page',
  imports: [Icon, NgTemplateOutlet, Benchmarks],
  templateUrl: './page.html',
  host: { '(document:keydown)': 'key($event)', '(document:click)': 'dismiss($event)' },
})
export class Page {
  private doc = inject(DOCUMENT);
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute).snapshot;
  @ViewChild('searchBox') searchBox!: ElementRef<HTMLDialogElement>;
  readonly lang: Locale = this.route.data['lang'];
  readonly ja = this.lang === 'ja';
  readonly prefix = this.ja ? '/ja' : '';
  readonly path = this.route.data['path'] as string;
  readonly home = this.path === this.prefix;
  readonly page = pages.find((p) => p.path === this.path);
  readonly menu = pages.filter((p) => p.lang === this.lang);
  readonly guides = this.menu.filter((p) => p.path.includes('/docs/'));
  readonly next = this.guides[this.guides.findIndex((p) => p.path === this.path) + 1];
  readonly nav = [
    { href: '/docs/start', name: this.ja ? 'ドキュメント' : 'Docs' },
    { href: '/examples', name: this.ja ? 'サンプル' : 'Examples' },
    { href: '/benchmarks', name: this.ja ? 'ベンチマーク' : 'Benchmarks' },
    { href: '/releases', name: this.ja ? 'リリース' : 'Releases' },
  ];
  readonly features = [
    {
      icon: 'bolt',
      title: this.ja ? 'ネイティブ実行' : 'Native compilation',
      href: '/docs/language',
      body: this.ja
        ? '型検査したコードを LLVM でネイティブ実行ファイルに変換します。'
        : 'Compile typed code to a native executable through LLVM.',
    },
    {
      icon: 'boxes',
      title: this.ja ? 'コンパイル時 DI' : 'Compile-time DI',
      href: '/docs/di',
      body: this.ja
        ? 'コンストラクタの型から依存関係を解決し、循環参照をビルド時に検出します。'
        : 'Declare dependencies in constructors. Catch cycles before the application starts.',
    },
    {
      icon: 'layers',
      title: this.ja ? 'メモリ管理' : 'Memory ownership',
      href: '/docs/memory',
      body: this.ja
        ? '所有権と借用を使って、値の移動や参照をコンパイル時に検査します。'
        : 'Track moves and borrows at compile time, with explicit control over allocation.',
    },
  ];
  readonly version = site.version;
  readonly install = install;
  readonly published = site.published;
  readonly samples = samples;
  readonly panel = this.store.selectSignal(SiteState.panel);
  readonly light = this.store.selectSignal(SiteState.light);
  readonly index = this.store.selectSignal(SiteState.example);
  readonly sample = computed(() => {
    const current = samples[this.index()];
    return { ...current, lines: current.text.split('\n').map((line) => tokens(line)) };
  });
  private matches = this.store.selectSignal(SiteState.results);
  readonly results = computed(() => this.matches().filter((x) => x.lang === this.lang));
  readonly copyStatus = signal('');
  private timeout?: ReturnType<typeof setTimeout>;
  constructor() {
    const title = this.page
      ? this.page.title + ' · Naxus' + (this.ja ? '（日本語）' : '')
      : this.ja
        ? 'Naxus プログラミング言語'
        : 'Naxus — The Naxus programming language';
    this.doc.documentElement.lang = this.lang;
    inject(Title).setTitle(title);
    const origin = 'https://naxus-lang.org';
    const description =
      this.page?.summary ??
      (this.ja
        ? 'Naxus は TypeScript に近い構文とコンパイル時 DI を備えたプログラミング言語です。LLVM でネイティブコードを生成します。'
        : 'Naxus combines TypeScript-like syntax, compile-time dependency injection and native compilation through LLVM.');
    const image = `${origin}/naxus-${this.lang}.png`;
    const imageAlt = this.ja
      ? 'Naxus — ネイティブの速さ。馴染みのある構文。'
      : 'Naxus — Native speed. Familiar syntax.';
    const meta = inject(Meta);
    const tags = {
      description,
      'og:type': 'website',
      'og:site_name': 'Naxus',
      'og:locale': this.ja ? 'ja_JP' : 'en_US',
      'og:url': origin + this.localeUrl(this.lang),
      'og:title': title,
      'og:description': description,
      'og:image': image,
      'og:image:type': 'image/png',
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': imageAlt,
      'twitter:card': 'summary_large_image',
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image': image,
      'twitter:image:alt': imageAlt,
    };
    for (const [key, content] of Object.entries(tags)) {
      meta.updateTag(key.startsWith('og:') ? { property: key, content } : { name: key, content });
    }
    for (const lang of ['en', 'ja'] as Locale[]) {
      const link =
        this.doc.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${lang}"]`) ??
        this.doc.createElement('link');
      link.rel = 'alternate';
      link.hreflang = lang;
      link.href = origin + this.localeUrl(lang);
      this.doc.head.appendChild(link);
    }
    afterNextRender(() => {
      const active = this.doc.querySelector<HTMLElement>('aside a.active');
      const nav = active?.parentElement;
      if (active && nav && nav.scrollWidth > nav.clientWidth) {
        nav.scrollLeft =
          active.getBoundingClientRect().left -
          nav.getBoundingClientRect().left -
          (nav.clientWidth - active.offsetWidth) / 2;
      }
      this.store.dispatch(new SetLight(this.doc.documentElement.dataset['theme'] === 'light'));
    });
  }
  localeUrl(lang: Locale) {
    const route = this.path.slice(this.prefix.length);
    return (lang === 'ja' ? '/ja' : '') + route || '/';
  }
  choose(index: number) {
    this.copyStatus.set('');
    this.store.dispatch(new SelectExample(index));
  }
  theme() {
    const light = !this.light();
    this.store.dispatch(new SetLight(light));
    this.doc.documentElement.dataset['theme'] = light ? 'light' : 'dark';
    try {
      localStorage.setItem('nx-theme', light ? 'light' : 'dark');
    } catch {}
  }
  open(panel: Panel) {
    const dialog = this.searchBox.nativeElement;
    if (dialog.open && panel !== 'search') dialog.close();
    this.store.dispatch(new OpenPanel(panel));
    if (panel === 'search') {
      const input = dialog.querySelector('input')!;
      input.value = '';
      if (!dialog.open) dialog.showModal();
      input.focus();
    }
  }
  filter(value: string) {
    this.store.dispatch(new FilterDocs(value));
  }
  selectResult(event: Event, path?: string) {
    if (!path || (event instanceof KeyboardEvent && event.isComposing)) return;
    // Preserve the browser's open-in-new-tab and save-link shortcuts.
    if (
      event instanceof MouseEvent &&
      (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
    )
      return;
    event.preventDefault();
    this.open(null);
    void this.router.navigateByUrl(path);
  }
  key(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.open('search');
    }
    if (e.key === 'Escape' && this.panel()) this.open(null);
  }
  dismiss(e: MouseEvent) {
    if (this.panel() === 'language' && !(e.target as Element).closest('.language')) this.open(null);
  }
  async copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      this.copyStatus.set(this.ja ? 'コピーしました' : 'Copied');
    } catch {
      this.copyStatus.set(this.ja ? '手動でコピーしてください' : 'Select and copy manually');
    }
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => this.copyStatus.set(''), 2200);
  }
}

@Component({ selector: 'nx-root', imports: [RouterOutlet], template: '<router-outlet />' })
export class Shell {}
const all = [{ path: '', lang: 'en' }, { path: '/ja', lang: 'ja' }, ...pages];
const routes: Routes = all.map(({ path, lang }) => ({
  path: path.slice(1),
  pathMatch: 'full',
  component: Page,
  data: { lang, path },
}));
export const config: ApplicationConfig = {
  providers: [
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    provideClientHydration(withEventReplay()),
    provideStore([SiteState]),
  ],
};
