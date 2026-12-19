非同期と並行処理
結果を待っている間に中断できる処理には async と await を使います。

## タイマーを待つ

`src/main.nx` で試せます。待機時間はミリ秒で指定します。

```nx
class App {
  async run() {
    await Task.sleep(10);
    console.log("Ready");
    return 0.0;
  }
}
```

## 複数の結果を待つ

`Task.all` で複数のタスクを待ち、入力順に結果を分割代入できます。[タイマーの実例](https://github.com/naxus-lang/naxus-compiler/tree/main/examples/async-clock) も参照してください。
