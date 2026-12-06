# parallel

three.js で 2 本の円柱を平行に並べて表示する、小さな 3D サンプルです。TypeScript と Vite で構成しています。

🌍 公開ページ: <https://maangie.github.io/parallel/>

## シーンの内容

- 緑の床(平面)
- 床の上に立つ 2 本の円柱(平行に配置)
- 環境光と、影を落とす平行光源
- `OrbitControls` によるマウス操作(回転・ズーム・パン)

## 必要な環境

- Node.js(corepack が使えること)
- Yarn 4(`package.json` の `packageManager` で 4.19.0 に固定。`corepack enable` で使えるようになります)

## セットアップ

```sh
corepack enable
yarn install --immutable
```

## 使い方

| コマンド | 内容 |
|---|---|
| `yarn dev` | 開発サーバーを起動する(<http://localhost:5173>) |
| `yarn build` | 型チェックのあと、本番用にビルドして `dist/` に出力する |
| `yarn preview` | `dist/` の内容を配信して確かめる(<http://localhost:4173>) |
| `yarn typecheck` | 型チェックだけ行う |
| `yarn test` | 単体テスト(Vitest)を実行する |
| `yarn test:watch` | 単体テストを、ファイルの変更を見張りながら実行する |
| `yarn test:e2e` | E2E テスト(Playwright)を実行する。ビルドしてプレビューサーバーを起動してから、ブラウザで確かめる |

## テスト 🧪

- **単体テスト** 🎬 `src/scene.test.ts`: シーンの組み立て(光源・床・円柱・カメラ)を、WebGL なしで確かめます。
- **E2E テスト** 🌐 `e2e/app.spec.ts`: Chromium でページを開き、スクリーンショットの色から空・床・2 本の円柱が描かれていること、ドラッグやホイールで視点が変わることを確かめます。

E2E テストを初めて動かすときは、Chromium を入れておきます。

```sh
yarn playwright install chromium
```

## CI 🤖

GitHub Actions(`.github/workflows/ci.yml`)が、プッシュとプルリクエストのたびに次を実行します。

1. 🔍 型チェック・🧪 単体テスト・📦 ビルド
2. 🌐 E2E テスト(失敗したときは、レポートを成果物として残します)

## 公開 🚀

main で 🤖 CI が成功すると、`.github/workflows/pages.yml` がそのコミットをビルドし、`dist/` を GitHub Pages に公開します。Actions の画面から手で動かすこともできます。

Pages では `/parallel/` の下で配信されるので、`vite.config.ts` の `base` を `./`(相対パス)にしています。E2E テストも同じく `/parallel/` の下で配信して確かめます。

## ディレクトリ構成

```
.
├── .github/workflows/
│   ├── ci.yml              # CI の設定(GitHub Actions)
│   └── pages.yml           # GitHub Pages への公開
├── e2e/
│   └── app.spec.ts         # E2E テスト(Playwright)
├── src/
│   ├── index.ts            # 描画とマウス操作(エントリポイント)
│   ├── scene.ts            # シーンの組み立て
│   └── scene.test.ts       # 単体テスト(Vitest)
├── index.html              # HTML(Vite の入り口)
├── playwright.config.ts    # Playwright の設定
├── tsconfig.json           # TypeScript の設定(strict)
├── vite.config.ts          # Vite と Vitest の設定
├── .yarnrc.yml             # Yarn の設定(node_modules を使う)
└── dist/                   # ビルド成果物(git 管理外)
```

## 使用技術

- [three.js](https://threejs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Yarn](https://yarnpkg.com/)
- [Vitest](https://vitest.dev/)
- [Playwright](https://playwright.dev/)

## 補足

- `dist/` は git 管理していません。必要なときは `yarn build` で生成してください。
- `OrbitControls` は動的 import で読み込んでいます。
