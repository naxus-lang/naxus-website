テスト
単体テストでは処理を分離し、仕様テストではアプリケーションの外部動作を検査します。

## 配置を選ぶ

| ファイル | コマンド | 対象 |
| --- | --- | --- |
| `src/**/*.test.nx` | `naxus test` | 単体 |
| `spec/**/*.spec.nx` | `naxus spec` | 外部仕様 |

## リポジトリをモックする

`@naxus/test` から `Mock` と `Expect` を import します。`@Mock() private store: Store` を注入し、サービスの呼び出し前に戻り値を設定します。

```nx
Mock.when(this.store.find(1)).thenReturn(12);
Expect.equal(this.service.find(1), 12);
Mock.verify(this.store.find(1)).times(1);
```

モックは設定した結果を返します。実際の SQL は隔離した PostgreSQL を使う仕様テストで確認します。

## カバレッジを測定する

```sh
naxus test --all
naxus test --coverage
```

集計対象は単体テストのみです。HTTP テンプレートの仕様テストは 8080 番ポートでサーバーを起動し、検証後に停止します。
