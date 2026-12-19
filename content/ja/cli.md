CLI とビルド
プロジェクト作成、診断、テスト、コンパイルを同じ CLI から実行します。

## 実行ファイルを作成する

[はじめに](/docs/start) で作成した hello で実行します。

```sh
naxus check
naxus build --release
./out/release/hello
```

## プロジェクトを設定する

最寄りの `naxus.toml` を読み、`src/main.nx` または `main.nx` を自動検出します。両方ある場合は `entry` で指定します。

```toml
name = "hello"
version = "0.1.0"
entry = "src/main.nx"

[paths]
"@app" = "./src"

[build.debug]
optimization = 0

[build.release]
optimization = 2
```

内部パスの別名には `[paths]` を使います。公式の `@naxus` パッケージは SDK に含まれます。外部パッケージの取得は未対応です。生成物を削除するには `naxus clean` を実行します。
