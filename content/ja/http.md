HTTP API
コントローラー、サービス、2 種類のテストを備えたヘルスチェック API を作成します。

## プロジェクトを作成する

HTTP テンプレートでは SDK の公式パッケージを使います。DB は不要です。

```sh
naxus new my-api --template http
cd my-api
naxus check
naxus test --all
naxus run
```

## リクエストを送る

別のターミナルで次を実行します。HTTP 200 と本文 `ok` が返ります。仕様テストを再実行する前に Ctrl+C でサーバーを停止します。

```sh
curl -fsS http://127.0.0.1:8080/api/health
```

## ルートを変更する

`src/health-controller.nx` の `@Controller("/api")` と `@Get("/health")` を組み合わせてパスを決めます。ルートを変えたら `spec/health.spec.nx` も更新します。テンプレートの待ち受けはループバックに限定しています。
