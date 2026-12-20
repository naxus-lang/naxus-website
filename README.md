# Naxus website

Naxus 公式サイトのソースです。Angular 22 で英語と日本語の全ページを静的 HTML に変換します。配信時の Node.js サーバーは不要です。

## 開発

Node.js 26 LTS と npm を使用します。検証に使うバージョンは [`.node-version`](.node-version) に固定し、GitHub Actions と Cloudflare Workers Builds で共有します。mise を使う場合は `mise exec "node@$(cat .node-version)" -- node -v` で指定したバージョンを確認できます。

```sh
npm ci --ignore-scripts
npm start -- --host 127.0.0.1
```

英語は `http://127.0.0.1:4200/`、日本語は `http://127.0.0.1:4200/ja` です。Markdown やバージョンを更新したときは `npm run content` を実行してください。

- `src/shell.ts` で経路とページを構成します。言語は URL で切り替えます。
- `src/state.ts` の NGXS ストアが検索、パネル、選択中のコード例、ベンチマークの測定規模と指標、配色を管理します。配色だけをブラウザに保存します。
- `content/en` と `content/ja` で同名の Markdown を編集します。1 行目がタイトル、2 行目が概要、以降が本文です。コードブロックは両言語で一致させます。`nx`、`sh`、`toml` を指定すると、`src/highlight.ts` の規則でビルド時に色分けされます。
- `tools/content.mjs` が本文と検索用データを生成します。`src/generated.ts` と `public/ribbon.svg` は生成物です。`public/mark.svg` と `tools/ribbon.mjs` の図案は仮案です。

## リンクのプレビュー

X カードと Open Graph のタグを各ページの静的 HTML に出力します。タイトルと概要はページごとに変わり、画像は英語版が `public/naxus-en.png`、日本語版が `public/naxus-ja.png` です。

ロゴや見出しを変更した場合は、`npm run build` の後に `node tools/cards.mjs` でトップページから 1200 × 630 の画像を再生成します。日本語フォントのある環境で Chrome または Playwright の Chromium を使い、日英両方の PNG を確認してコミットしてください。配信時は再生成しません。

## 言語別ベンチマーク

測定のコマンドと条件は `content/ja/benchmarks.md` にあります。サイトのビルド時に `tools/benchmarks.mjs` が次のデータを検査して、言語・規模・指標ごとの中央値を算出します。

- `public/benchmarks/http.csv` は HTTP 測定の `samples.csv` です。32 接続と 128 接続で 6 言語を各 5 回測定しています。
- `public/benchmarks/build.csv` は `report.json` の `cases[ファイル数][言語][試行].full` から数値を抽出したものです。100 ファイルと 1,000 ファイルで 5 言語を各 10 回測定しています。

CSV はダウンロード可能です。更新時は日英の測定条件、測定日、バージョン、テストで照合する代表値も確認してください。

## 検証

```sh
npm test
npm run build
npm run test:deploy
./node_modules/.bin/playwright install chromium
npm run test:browser
```

ビルドで全 26 ページのタイトル、言語、内部リンクを検査し、配布先に `licenses.txt` を収めます。ブラウザ試験は PC とスマートフォンの画面幅で検索結果のクリックと Enter キーによる遷移、コピー、言語・配色切り替え、コードの色分け、比較グラフの操作を確認します。Mac に Google Chrome がある場合はそれを使用できます。

対応する SDK があれば `npm run test:sdk` を実行します。PATH を使うか、`NAXUS_BIN` に SDK の `bin/naxus` を指定してください。新規プロジェクト、トップページの 5 例、単体テストと HTTP 仕様テストを一時ディレクトリで検証します。ローカルのポート 8080 を使用します。

## リリース手順

`content/site.json` に SDK と拡張の版を設定します。`published: false` の間はローカル検証用の mise コマンドを表示します。GitHub Releases の公開後、匿名で取得した実ファイルのチェックサムを照合し、`sha256` と `vsixSha256` に 64 桁の小文字の値を設定してから `published` を true にします。再度ビルドとテストを実行し、掲載する mise コマンドを新しい環境で検証します。

配信後、mise と Xcode Command Line Tools を導入した Apple Silicon Mac で `npm run test:published` を実行します。本番の日英両ページのコマンドと VSIX リンクをローカルの版・チェックサムと照合し、一時 HOME 内で VSIX の検証と SDK の匿名インストールを行います。CLI・LSP・doctor と `test:sdk` が成功することを確認してください。公開前の CI ではこの試験を実行しません。

## Cloudflare Workers へのデプロイ

Workers Builds でこのリポジトリの `main` を本番ブランチに設定します。ルートディレクトリはリポジトリの直下、ビルドコマンドは `npm run build`、デプロイコマンドは `npx wrangler deploy` です。

[`wrangler.jsonc`](wrangler.jsonc) で Worker 名、互換性日付、配信先の `dist/website/browser` を指定します。末尾のスラッシュを省いた URL で各ページの静的 HTML を配信します。既存のデプロイコマンドに `--assets ./dist/website/browser` が付いている場合も同じディレクトリを使用します。

GitHub Actions は `npm run test:deploy` で Wrangler の設定を検証します。実際の配信は Cloudflare 側で行います。SDK のリリース作成や DNS の変更は含みません。

## ライセンス

サイトのソースは [Apache-2.0](LICENSE) です。Space Grotesk と IBM Plex Mono のライセンスを配布物に含めます。
