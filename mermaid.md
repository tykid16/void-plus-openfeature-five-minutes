# フラグ参照・UI 表示切り替え（Mermaid ソース）

このファイルは [README.md](./README.md) に埋め込んでいる図と同じ内容の **Mermaid ソース**です。エディタやドキュメントツールで単体利用する場合に使えます。

---

## 1. フラグ参照の流れ（`06_react_api.js`）

OpenFeature のクライアントが `InMemoryProvider` 経由で `with-cows` を評価し、HTTP コンテキスト（`X-Cow` ヘッダ）を `contextEvaluator` に渡すまでの流れ。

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

---

## 2. UI の表示切り替えの流れ（`void-ui` + 開発時プロキシ）

ブラウザが Vite（:3000）経由で API にアクセスし、レスポンスの `body` を `<pre>` で表示するまで。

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
  U->>U: withCows を表示、body を pre で描画\n（cowsay またはプレーンテキスト）
```
