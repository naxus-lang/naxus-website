はじめに
Apple Silicon Mac に SDK を導入し、最初のネイティブプログラムを実行します。

## mise で導入する

シェルで [mise](https://mise.jdx.dev/) を有効にします。Xcode Command Line Tools がなければ `xcode-select --install` を実行します。SDK にはコンパイラ、LLVM バックエンド、言語サーバー、ランタイム、公式パッケージを同梱しています。

[[help]]

次のコマンドは Naxus のバージョンを**グローバルに設定**します。SDK の SHA-256 は[リリース](/releases)で確認できます。

```sh
[[install]]
```

以前の手順で `github:naxus-lang/naxus-compiler` を使っていた場合は、上のコマンドの後に一度だけ `mise use -g --remove github:naxus-lang/naxus-compiler` を実行すると、旧名のグローバル設定を外せます。インストール済みの旧版は残ります。

## プロジェクトを実行する

新しいターミナルで空の作業ディレクトリに移動し、CLI と LSP がどちらも `[[version]]` を返すことを確認します。

```sh
naxus --version
naxus-lsp --version
naxus doctor
naxus new hello
cd hello
naxus check
naxus run
```

`Hello, Naxus!` と表示されます。`src/greeting-service.nx` のメッセージを変更して `naxus test --all` を実行すると、単体テストと外部仕様の両方への影響を確認できます。メッセージを戻すと両方が成功します。

## エディタを設定する

以下の VSIX ファイルを保存し、VS Code または Cursor の「拡張機能 → … → VSIX からインストール…」で選択します。拡張機能は SDK に同梱された言語サーバーを使用します。

[[download]]

信頼できるプロジェクトをフォルダーで開きます。`.nx` の `text` で F12 を押すと定義へ移動できます。保存するとプロジェクト全体を診断します。SDK 更新後は「Naxus: Restart Language Server」を実行します。

## ローカルビルド

[SDK のビルド手順](https://github.com/naxus-lang/naxus/blob/main/README.ja.md) に従い、リポジトリのルートで `mise run check-release` を実行すると、`compiler/out/dist` に SDK、VSIX、両方のチェックサムが生成されます。
