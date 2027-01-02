# dsh-paper-doc-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（相容 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛

## 簡介

`dsh-paper-doc-adapter` 是一款面向教研、命題與閱卷管理人員的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的試卷解析結果（試卷表頭加每道題一行），依據版本化規則庫 `rules/paper-doc-adapter.yaml`（`PD-001`–`PD-008`，版本 `2026.1`）逐項核對題號與題幹齊備性、答案或解析填寫、各題分值合計與試卷總分自洽、本機構題型口徑、難度區間、題目標識（如 yotta ID）唯一性、知識點標註及題幹佔位符殘留，輸出精確到行與欄的覆核差異清單。

> **通用表格核對邊界提示**：本外掛將試卷解析結果按通用表格核對，不解析各題型內部結構（不核對答案字母是否落在所給選項內、不核對填空題空數或單選題唯一正確項）；`0–1` 難度區間為預設本地約定，可按需調整為 1–5 或百分制。因未附帶 JY/T 0606 原文或外部題庫欄位規範，所有規則嚴重級封頂 `warn` 或 `info`。

![dsh-paper-doc-adapter 工具卡片截圖](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. 在對話中使用隨包快速體驗範例（`samples/quickstart/input/PD-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本地倉庫目錄離線重現預期結果，可執行：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

預期摘要：`paper_doc_adapter: 1 issue(s)`，`skipped: 1`（完整結果見 `samples/quickstart/expected/result.json`）。

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **試題要素與總分算術核對（`PD-001`–`PD-003`）**：核對題號（`questionNo`）與題幹（`stem`）雙項必填、答案（`answer`）或解析（`explanation`）至少填寫一項，並加總各題分值與表頭 `totalScore` 比對（預設容差 `0.01`），空白或不可解析分值逐行報出。
- **題型與難度機構口徑（`PD-004`、`PD-005`）**：`PD-004` 支援按本機構題型詞表核對（出廠留空並進入 `skipped`）；`PD-005` 核對難度係數是否可解析為數字並落在設定區間（預設 `0`–`1`）。
- **防覆蓋標識唯一性與佔位符掃描（`PD-006`–`PD-008`）**：核對題目標識（如 yotta ID）齊備且唯一（忽略空白字元，防止匯入題庫時靜默覆蓋已有題目）、知識點已標註以及題幹不含範本佔位符。
- **規則與程式碼分離**：8 條規則全部宣告在 YAML 中，載入期校驗引文與依據封頂；`skipped` 透明報告未執行檢查。
- **純本地零副作用**：不聯網、不呼叫模型、不修改原始檔，支援 `native` 與 `ptc` 批次核對。

## 工作原理

![dsh-paper-doc-adapter 工作流程圖](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

外掛註冊單一工具 `paper_doc_adapter`。呼叫時讀取 JSON/YAML 試卷解析結果（表頭 + 每題一行），透過 `parseTable` 保留原始欄名並載入 `rules/paper-doc-adapter.yaml` 逐條執行 8 條規則，輸出結構化 `issues`（含 `locator.row`、`locator.column`、`found`、`expected`、`basis`、`fix`）與 `skipped` 清單。

## 命令、工具與介面

| 工具名 | 作用 | 主要參數 |
| --- | --- | --- |
| `paper_doc_adapter` | 對試卷解析結果執行 `PD-001`–`PD-008` 結構與分值自洽核對 | `file`、`material` |

完整外掛設定鍵（含 `maxBytes`）、8 條規則明細、規則級參數及材料格式範例詳見 [docs/configuration.md](docs/configuration.md)。外掛不新增獨立面板或斜線命令，結果透過 DSH 工具卡片展示。

## 設定

外掛設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`maxBytes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中調整；規則級參數（`PD-003` 容差、`PD-004` 題型詞表、`PD-005` 難度上下限、`PD-008` 佔位符詞表）儲存在 `rules/paper-doc-adapter.yaml` 中。完整設定表見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **權限聲明**：僅讀取使用者指定的本地材料檔案（`writes: []`、`network: false`、`external: []`），不聯網、無遙測、不寫盤（隱私說明見 [PRIVACY.md](PRIVACY.md)）。
- **教研審查邊界**：外掛僅核對試卷解析表格的結構齊備、分值加總與鍵唯一性，不判斷題目品質、答案正確性、難度恰當性或考查目標達成度。
- **不校驗題型內部結構**：不核對選擇題選項範圍、填空題空數或題幹與答案語意一致性。
- **檔案體積與未配置規則**：受 `maxBytes`（預設 20 MiB）限制；`PD-004` 出廠 `values` 為空、`PD-006` 缺標識欄或 `PD-003` 表頭總分不可解析時自動進入 `skipped`。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（相容 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行方式**：純本地離線，支援 Windows / macOS / Linux

## 擴充與進階

- **配置本機構題型與難度刻度**：複製 `rules/paper-doc-adapter.yaml`，為 `PD-004` 填入 `values`，並按需將 `PD-005` 的 `min` / `max` 調整為 `1`–`5` 或 `0`–`100`，透過 `rulesFile` 載入。
- **目錄批次核對**：對整學期試卷解析檔案批次自檢時建議使用 `ptc` 模式，僅付一次 schema 開銷。

## FAQ

**Q：為什麼 `PD-006` 特別強調題目標識唯一？**
A：兩道題共用同一 yotta/題庫 ID 在匯入時會靜默覆蓋已有題目，因此 `PD-006` 將重複與空標識均作為 `warn` 報出（整欄缺失時歸入 `skipped`）。

**Q：各題分值合計與表頭總分差 0.5 分會被查出嗎？**
A：會。`PD-003` 預設容差為 `0.01`，超出容差以及空白/非數字分值行都會逐項報出。

**Q：`序號` 和 `題號` 可以合併為一欄嗎？**
A：建議分開。`序號` 僅用於報告行定位顯示，正式題號請放在獨立的 `題號`（`questionNo`）欄中。

## 生態與互操作

`dsh-paper-doc-adapter` 屬於 PerryLink DeepSeek Harness 外掛家族（Apache-2.0），可與 `dsh-essay-rubric-check`、`dsh-learning-gap-check` 等教研與教學評估外掛搭配使用。完整家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。問題排查見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，變更記錄見 [CHANGELOG.md](CHANGELOG.md)，安全揭露見 [SECURITY.md](SECURITY.md)。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
