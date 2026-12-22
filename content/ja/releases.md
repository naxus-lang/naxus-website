リリース
Naxus は開発中です。構文、パッケージ API、コンパイラの挙動は変更される可能性があります。

## v[[version]]

[[release]]

Naxus 製のコンパイラ、CLI、パッケージ管理ツールを同梱しました。ワークスペース内では `naxus --package <名前> check` で対象を選択できます。

対象は Apple Silicon Mac です。SDK には CLI、言語サーバー、LLVM バックエンド、ランタイム、公式パッケージを含みます。mise と VS Code・Cursor の設定は [はじめに](/docs/start) を参照してください。

- `naxus new my-api --template http` で API を作成できます。
- 単体テストと実際にサーバーを起動する HTTP 仕様テストが付属します。
- エディタで補完、引数ヒント、定義ジャンプを利用できます。

## 問題を報告する

[GitHub Issues](https://github.com/naxus-lang/naxus/issues) でバージョン、環境、最小の再現例、期待する結果をお知らせください。認証情報は事前に除外してください。Naxus は AI を活用して開発し、言語設計とアーキテクチャは開発者が決定しています。
