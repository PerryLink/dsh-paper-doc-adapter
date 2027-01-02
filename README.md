# dsh-paper-doc-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,507**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-paper-doc-adapter)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-paper-doc-adapter` 是一款面向教研、命题与阅卷管理人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的试卷解析结果（试卷表头加每道题一行），依据版本化规则库 `rules/paper-doc-adapter.yaml`（`PD-001`–`PD-008`，版本 `2026.1`）逐项核对题号与题干齐备性、答案或解析填写、各题分值合计与试卷总分自洽、本机构题型口径、难度区间、题目标识（如 yotta ID）唯一性、知识点标注及题干占位符残留，输出精确到行与栏的复核差异清单。

> **通用表格核对边界提示**：本插件将试卷解析结果按通用表格核对，不解析各题型内部结构（不核对答案字母是否落在所给选项内、不核对填空题空数或单选题唯一正确项）；`0–1` 难度区间为默认本地约定，可按需调整为 1–5 或百分制。因未附带 JY/T 0606 原文或外部题库字段规范，所有规则严重级封顶 `warn` 或 `info`。

![dsh-paper-doc-adapter 工具卡片截图](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

2. 在对话中使用随包快速体验样例（`samples/quickstart/input/PD-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本地仓库目录离线复现预期结果，可执行：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

预期摘要：`paper_doc_adapter: 1 issue(s)`，`skipped: 1`（完整结果见 `samples/quickstart/expected/result.json`）。

![快速上手运行截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **试题要素与总分算术核对（`PD-001`–`PD-003`）**：核对题号（`questionNo`）与题干（`stem`）双项必填、答案（`answer`）或解析（`explanation`）至少填写一项，并加总各题分值与表头 `totalScore` 比对（默认容差 `0.01`），空白或不可解析分值逐行报出。
- **题型与难度机构口径（`PD-004`、`PD-005`）**：`PD-004` 支持按本机构题型词表核对（出厂留空并进入 `skipped`）；`PD-005` 核对难度系数是否可解析为数字并落在配置区间（默认 `0`–`1`）。
- **防覆盖标识唯一性与占位符扫描（`PD-006`–`PD-008`）**：核对题目标识（如 yotta ID）齐备且唯一（忽略空白字符，防止导入题库时静默覆盖已有题目）、知识点已标注以及题干不含模板占位符。
- **规则与代码分离**：8 条规则全部声明在 YAML 中，加载期校验引文与依据封顶；`skipped` 透明报告未执行检查。
- **纯本地零副作用**：不联网、不调用模型、不修改源文件，支持 `native` 与 `ptc` 批量核对。

## 工作原理

![dsh-paper-doc-adapter 工作流程图](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

插件注册单个工具 `paper_doc_adapter`。调用时读取 JSON/YAML 试卷解析结果（表头 + 每题一行），通过 `parseTable` 保留原始列名并加载 `rules/paper-doc-adapter.yaml` 逐条执行 8 条规则，输出结构化 `issues`（含 `locator.row`、`locator.column`、`found`、`expected`、`basis`、`fix`）与 `skipped` 清单。

## 命令、工具与界面

| 工具名 | 作用 | 主要参数 |
|---|---|---|
| `paper_doc_adapter` | 对试卷解析结果执行 `PD-001`–`PD-008` 结构与分值自洽核对 | `file`、`material` |

完整插件配置键（含 `maxBytes`）、8 条规则明细、规则级参数及材料格式示例详见 [docs/configuration.md](docs/configuration.md)。插件不新增独立面板或斜杠命令，结果通过 DSH 工具卡片展示。

## 配置

插件配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`maxBytes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中调整；规则级参数（`PD-003` 容差、`PD-004` 题型词表、`PD-005` 难度上下限、`PD-008` 占位符词表）保存在 `rules/paper-doc-adapter.yaml` 中。完整配置表见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **权限声明**：仅读取用户指定的本地材料文件（`writes: []`、`network: false`、`external: []`），不联网、无遥测、不写盘（隐私说明见 [PRIVACY.md](PRIVACY.md)）。
- **教研审查边界**：插件仅核对试卷解析表格的结构齐备、分值加总与键唯一性，不判断题目质量、答案正确性、难度恰当性或考查目标达成度。
- **不校验题型内部结构**：不核对选择题选项范围、填空题空数或题干与答案语义一致性。
- **文件体积与未配置规则**：受 `maxBytes`（默认 20 MiB）限制；`PD-004` 出厂 `values` 为空、`PD-006` 缺标识列或 `PD-003` 表头总分不可解析时自动进入 `skipped`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.7.0`
- **运行方式**：纯本地离线，支持 Windows / macOS / Linux

## 扩展与进阶

- **配置本机构题型与难度刻度**：复制 `rules/paper-doc-adapter.yaml`，为 `PD-004` 填入 `values`（如 `[单选题, 多选题, 填空题, 解答题]`），并按需将 `PD-005` 的 `min` / `max` 调整为 `1`–`5` 或 `0`–`100`，通过 `rulesFile` 加载。
- **目录批量核对**：对整学期试卷解析文件批量自检时建议使用 `ptc` 模式，仅付一次 schema 开销。

## FAQ

**Q：为什么 `PD-006` 特别强调题目标识唯一？**
A：两道题共用同一 yotta/题库 ID 在导入时会静默覆盖已有题目，因此 `PD-006` 将重复与空标识均作为 `warn` 报出（整列缺失时归入 `skipped`）。

**Q：各题分值合计与表头总分差 0.5 分会被查出吗？**
A：会。`PD-003` 默认容差为 `0.01`，超出容差以及空白/非数字分值行都会逐项报出。

**Q：`序号` 和 `题号` 可以合并为一列吗？**
A：建议分开。`序号` 仅用于报告行定位显示，正式题号请放在独立的 `题号`（`questionNo`）列中。

## 生态与互操作

`dsh-paper-doc-adapter` 属于 PerryLink DeepSeek Harness 插件家族（99 个 Apache-2.0 插件），可与 [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)、[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check) 等教研与教学评估插件配合使用。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。问题排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)，安全披露见 [SECURITY.md](SECURITY.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
