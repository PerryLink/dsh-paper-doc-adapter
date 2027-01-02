# dsh-paper-doc-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン

## 概要

`dsh-paper-doc-adapter` は、教研・作問・採点運用向けの DeepSeek Harness（DSH）オフライン読み取り専用プラグインです。JSON または YAML 形式の試験問題解析テーブル（試験ヘッダー＋1問1行）を読み取り、バージョン管理済みルールセット `rules/paper-doc-adapter.yaml`（`PD-001`–`PD-008`、`2026.1`）に基づいて問題番号・問題文の完備性、解答または解説の有無、配点合計と `totalScore` の整合、機関別出題形式語彙、難易度範囲、問題 ID（yotta ID 等）の一意性、知識点タグ、テンプレートプレースホルダ残留を行・列単位で検出します。

> **汎用テーブル境界に関する注意**：本プラグインは解析済み試験データを汎用テーブルとして検査し、選択肢範囲や穴埋め空欄数など出題形式固有の内部構造は解析しません。デフォルトの難易度範囲 `0–1` はローカル既定値であり変更可能です。JY/T 0606 原文は同梱されないため、すべてのルール重大度は `warn` または `info` が上限です。

![dsh-paper-doc-adapter ツールカード](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## クイックスタート

1. DSH にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. 同梱サンプル（`samples/quickstart/input/PD-001-unsafe.json`）をチャットで実行します：

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. ローカルリポジトリでオフライン検証を再現する場合：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

期待サマリー：`paper_doc_adapter: 1 issue(s)`、`skipped: 1`（詳細は `samples/quickstart/expected/result.json`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

## 主な機能

- **問題要素と配点合計チェック（`PD-001`–`PD-003`）**：`questionNo` と `stem` の必須確認、`answer` または `explanation` の記載確認、各問配点の合計とヘッダー `totalScore` の一致確認（既定許容差 `0.01`）を行います。
- **機関別問題形式・難易度スケール（`PD-004`、`PD-005`）**：`PD-004` は設定済み形式リストと照合（既定は空で `skipped`）；`PD-005` は難易度が数値かつ `min`–`max`（既定 `0`–`1`）内か検証します。
- **ID 一意性とプレースホルダ検出（`PD-006`–`PD-008`）**：インポート時の静かな上書きを防ぐため重複・空の問題 ID（yotta ID 等）を検出し、知識点タグとプレースホルダ残留も検査します。
- **ルールとコードの分離**：8 ルールはすべて YAML に定義され、未実行ルールは `skipped` として明示報告されます。
- **完全オフライン・副作用ゼロ**：通信・モデル呼び出し・ファイル変更を行わず、`native` と `ptc` の両モードに対応します。

## 動作の仕組み

![dsh-paper-doc-adapter ワークフロー図](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

単一ツール `paper_doc_adapter` を登録します。JSON/YAML テーブルを元の列名を保持したまま `parseTable` で読み込み、`rules/paper-doc-adapter.yaml` の 8 ルールを実行して `issues`（`locator.row`、`locator.column`、`found`、`expected`、`basis`、`fix`）と `skipped` を返します。

## コマンド・ツール・UI

| ツール名 | 用途 | 主なパラメータ |
| --- | --- | --- |
| `paper_doc_adapter` | 試験問題解析テーブルに対して `PD-001`–`PD-008` の構造・配点整合チェックを実行 | `file`、`material` |

全設定キー（`maxBytes` を含む）と 8 ルール詳細は [docs/configuration.md](docs/configuration.md) を参照してください。結果は標準の DSH ツールカードで表示されます。

## 設定

プラグイン設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`maxBytes`、`timeoutMs`）は `cordis.yml` / プロファイルパッチで調整できます。ルール別パラメータは `rules/paper-doc-adapter.yaml` にあります。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **権限**：ユーザーが指定したローカルファイルのみ読み取ります（`writes: []`、`network: false`、`external: []`）。通信・テレメトリ・書き込みは一切ありません（[PRIVACY.md](PRIVACY.md) 参照）。
- **教研レビュー境界**：構造の完備性・配点計算・ID 一意性のみを確認し、出題品質や正答の妥当性は評価しません。
- **問題形式別の内部構造は未解析**：選択肢範囲や穴埋め空欄数などは検査しません。
- **サイズ上限と未設定ルール**：`maxBytes`（既定 20 MiB）の上限があります。`PD-004` の `values` が空、`PD-006` の ID 列欠如、`PD-003` の `totalScore` 解析不可の場合は `skipped` に入ります。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **実行環境**：Windows / macOS / Linux（完全オフライン）

## 拡張と応用

- **機関別形式と難易度尺度の設定**：`rules/paper-doc-adapter.yaml` を複製し、`PD-004` の `values` や `PD-005` の `min`/`max`（例：`1`–`5` や `0`–`100`）を設定して `rulesFile` で読み込みます。
- **一括ディレクトリ検証**：多数の試験ファイルを検証する場合は `ptc` モードが効率的です。

## FAQ

**Q：なぜ `PD-006` は問題 ID の一意性を `warn` として重視するのですか？**
A：同一の yotta/問題バンク ID が重複すると、インポート時に既存問題が黙って上書きされる恐れがあるためです。

**Q：各問配点の合計が `totalScore` と 0.5 点ずれていたら検出されますか？**
A：はい。`PD-003` の既定許容差は `0.01` であり、空白・非数値セルも個別に報告されます。

**Q：表示用連番と問題番号（`questionNo`）は別列にすべきですか？**
A：はい。表示用連番は行ロケータに使い、正式な問題番号は独立した `questionNo` 列に置いてください。

## エコシステムと相互運用

`dsh-paper-doc-adapter` は PerryLink DeepSeek Harness プラグイン群（Apache-2.0）の一部で、`dsh-essay-rubric-check` や `dsh-learning-gap-check` と連携できます。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。詳細は [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md) を参照してください。ライセンスは [Apache-2.0](LICENSE) です。
