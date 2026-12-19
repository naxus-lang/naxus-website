DI（依存性注入）
コンストラクタの型から依存関係を解決し、ビルド時にグラフを検査します。

## サービスを宣言する

hello テンプレートでは `src/greeting-service.nx` に次のクラスを定義します。

```nx
class GreetingService {
  text() {
    return "Hello, Naxus!";
  }
}
```

## 型で依存先を指定する

`src/main.nx` でサービスを使います。コンストラクタで private として受け取ったサービスには `this.greeting` でアクセスします。

```nx
import { GreetingService } from './greeting-service.nx';

class App {
  constructor(private greeting: GreetingService) {}

  run() {
    return this.greeting.text();
  }
}
```

プロジェクトのルートで `naxus graph src/main.nx` を実行すると依存グラフを確認できます。
