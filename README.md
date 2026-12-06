# parallel

three.js で 2 本の円柱を平行に並べて表示する、小さな 3D サンプルです。TypeScript と Vite で構成しています。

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

型チェックだけ行う場合は、次のコマンドを使います。

```sh
yarn typecheck
```

## ディレクトリ構成

```
.
├── src/
│   └── index.ts            # シーンの定義(エントリポイント)
├── index.html              # HTML(Vite の入り口)
├── tsconfig.json           # TypeScript の設定(strict)
├── .yarnrc.yml             # Yarn の設定(node_modules を使う)
└── dist/                   # ビルド成果物(git 管理外)
```

## 使用技術

- [three.js](https://threejs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Yarn](https://yarnpkg.com/)

## 補足

- `dist/` は git 管理していません。必要なときは `yarn build` で生成してください。
- `OrbitControls` は動的 import で読み込んでいます。
