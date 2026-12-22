PostgreSQL
HTTP アプリケーションで非同期 PostgreSQL 接続プールを使用します。

## テスト DB を用意する

libpq を導入し、PATH から `pg_config` を実行できるようにします。コンパイラの [web-pg サンプル](https://github.com/naxus-lang/naxus/tree/main/compiler/examples/web-pg) を使用します。`examples/web-pg` に次の `naxus.toml` を作成します。

```toml
name = "web-pg"
version = "0.1.0"
```

`PGHOST`、`PGDATABASE`、`PGUSER` で隔離したテスト環境を指定します。認証情報はリポジトリの外で管理します。`naxus run` で起動します。

## プールを確認する

```sh
curl -fsS http://127.0.0.1:19085/db/probe
```

ハンドラーが `this.pg.scalar("SELECT 1 AS value")` の結果を待ちます。`ok` が返れば接続を確認できています。アプリ全体でプールを共有し、トランザクション中は同じ接続を保持します。
