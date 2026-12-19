export const samples = [
  {
    name: 'Hello world',
    icon: 'terminal',
    file: 'main.nx',
    slug: 'start',
    en: 'The entry point is a class. Return a string from run() to print it to the terminal.',
    ja: 'エントリは App クラスです。run() から文字列を返すと、ターミナルに表示されます。',
    command: 'naxus run',
    output: 'Hello, Naxus!',
    text: `class App {
  run() {
    return "Hello, Naxus!";
  }
}`,
  },
  {
    name: 'Dependency injection',
    icon: 'boxes',
    file: 'main.nx',
    slug: 'di',
    en: 'Declare the service you need in the constructor. Naxus resolves the dependency graph at compile time.',
    ja: '必要なサービスをコンストラクタで宣言し、コンパイル時に依存関係を解決します。',
    command: 'naxus run',
    output: 'Hello, Naxus!',
    text: `import { GreetingService } from './greeting-service.nx';

class App {
  constructor(private greeting: GreetingService) {}

  run() {
    return this.greeting.text();
  }
}`,
  },
  {
    name: 'HTTP API',
    icon: 'server',
    file: 'health-controller.nx',
    slug: 'http',
    en: 'The HTTP template wires this controller to a local server. Use curl to check its health endpoint.',
    ja: 'HTTP テンプレートがこのコントローラーをサーバーに接続します。curl で応答を確認できます。',
    command: 'curl http://127.0.0.1:8080/api/health',
    output: 'ok',
    text: `import { Controller, Get } from '@naxus/http';
import { HealthService } from './health-service.nx';

@Controller("/api")
class HealthController {
  constructor(private service: HealthService) {}

  @Get("/health")
  health() {
    return Http.ok(this.service.status());
  }
}`,
  },
  {
    name: 'Async',
    icon: 'bolt',
    file: 'main.nx',
    slug: 'async',
    en: 'Await a timer without blocking the worker. The next line runs after the delay.',
    ja: 'ワーカーをブロックせずにタイマーを待機し、時間が経過すると次の行に進みます。',
    command: 'naxus run',
    output: 'Ready',
    text: `class App {
  async run() {
    await Task.sleep(10);
    console.log("Ready");
    return 0.0;
  }
}`,
  },
  {
    name: 'Testing',
    icon: 'test',
    file: 'health-service.test.nx',
    slug: 'testing',
    en: 'Test the HTTP template’s service directly. The unit test does not open a network connection.',
    ja: 'HTTP テンプレートのサービスを単体でテストします。ネットワークには接続しません。',
    command: 'naxus test',
    output: '1 passed, 0 failed',
    text: `import { Test, Expect } from '@naxus/test';
import { HealthService } from './health-service.nx';

class HealthServiceTest {
  constructor(private service: HealthService) {}

  @Test("reports readiness")
  ready() {
    Expect.equal(this.service.status(), "ok");
  }
}`,
  },
];
