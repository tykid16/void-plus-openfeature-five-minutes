<!-- markdownlint-disable MD033 -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-feature/community/0e23508c163a6a1ac8c0ced3e4bd78faafe627c7/assets/logo/horizontal/white/openfeature-horizontal-white.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-feature/community/0e23508c163a6a1ac8c0ced3e4bd78faafe627c7/assets/logo/horizontal/black/openfeature-horizontal-black.svg">
    <img align="center" alt="OpenFeature Logo">
  </picture>
</p>

<h2 align="center">Five Minutes to Feature Flags Tutorial</h2>

## 👋 Hey there!

This repo contains everything you need to start on your OpenFeature journey.

**To get started, choose one of the options below:**

### 👩‍💻 Interactive Tutorial

Want to learn about OpenFeature interactively in the browser? If so, check out our Five Minutes to Feature Flags lesson on [Killercoda](https://killercoda.com/).

[![Click here](https://img.shields.io/badge/Click%20here-Interactive%20Tutorial-green)](https://killercoda.com/open-feature/scenario/five-minutes-to-feature-flags)

> **Note**
> Requires a free Killercoda account

### 📚 Written Tutorial

Prefer to work on your own computer? We have your covered! Head over to the Five Minutes to Feature Flags tutorial on the OpenFeature docs.

[![Click here](https://img.shields.io/badge/Click%20here-Written%20Tutorial-green)](https://openfeature.dev/docs/tutorials/five-minutes-to-feature-flags)

## 🙌 Acknowledgment

Special thanks to Pete Hodgson for creating [the blog](https://blog.thepete.net/blog/2023/03/02/five-minutes-to-feature-flags/) that inspired this tutorial.

---

## 拡張: void-ui / `06_react_api.js`（このリポジトリ）

チュートリアルに加え、React（`void-ui`）と API（`06_react_api.js`）で **ターゲティング付き**のデモがあります。以下は **フラグの参照**と **UI の表示切り替え**の流れです（Mermaid）。図のソースのみは [mermaid.md](./mermaid.md) にも置いています。

### フラグ参照の流れ

OpenFeature のクライアントが `InMemoryProvider` 経由で `with-cows` を評価し、`X-Cow` を評価コンテキストに載せて `contextEvaluator` へ渡すまでの流れです。

```mermaid
flowchart TB
  subgraph Request["HTTP リクエスト"]
    H["ヘッダ X-Cow（任意）"]
  end

  subgraph Server["Express :3333"]
    R["ルート GET /api/hello"]
    C["評価コンテキスト\ncontext.cow = req.get('x-cow')"]
    OF["OpenFeature.getClient()"]
    EV["getBooleanValue('with-cows', false, context)"]
    IMP["InMemoryProvider + FLAG_CONFIGURATION"]
    CE["contextEvaluator(context)\nBessie → variant 'on' / それ以外 → 'off'"]
    VAR["variants: on=true, off=false"]
  end

  H --> R
  R --> C
  C --> OF
  OF --> EV
  EV --> IMP
  IMP --> CE
  CE --> VAR
  EV --> RES["評価結果 withCows: boolean"]
  VAR --> RES
```

### UI の表示切り替えの流れ

開発時は Vite（既定ポート 3000）が `/api` を Express（3333）へプロキシします。React は `fetch('/api/hello')` の結果で `withCows` と本文（プレーン or cowsay）を切り替えます。

```mermaid
sequenceDiagram
  autonumber
  participant U as ブラウザ React
  participant V as Vite dev :3000
  participant E as Express :3333
  participant OF as OpenFeature

  U->>U: チェック「X-Cow: Bessie」ON/OFF
  U->>V: fetch /api/hello（任意で Header X-Cow）
  Note over V,E: server.proxy /api → 127.0.0.1:3333
  V->>E: GET /api/hello
  E->>OF: getBooleanValue + context
  OF-->>E: withCows
  E-->>V: JSON { withCows, body }
  V-->>U: JSON
  U->>U: withCows を表示、body を pre で描画（cowsay またはプレーン）
```
