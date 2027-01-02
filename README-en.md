# dsh-paper-doc-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Offline local read-only plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,507** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-paper-doc-adapter); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-paper-doc-adapter` is an offline, local read-only DeepSeek Harness (DSH) plugin for curriculum research, exam authoring, and grading operations. It reads a JSON or YAML parsed exam-paper table (paper header plus one row per question) and evaluates rules `PD-001` through `PD-008` in `rules/paper-doc-adapter.yaml` (`2026.1`) covering question number and stem completeness, answer/explanation presence, score summation against header `totalScore`, institutional question-type vocabularies, difficulty ranges, question ID (such as yotta ID) uniqueness, knowledge-point tagging, and template placeholder detection.

> **Generic-Table Boundary Notice**: This plugin treats parsed exam papers as generic tables and does not inspect per-question-type internal structure (such as matching answer letters against options or counting fill-in-the-blank slots). The default `0–1` difficulty range is a local convention that can be adjusted or disabled. Because verbatim JY/T 0606 clauses are not bundled, all rules are capped at `warn` or `info`.

![dsh-paper-doc-adapter tool card screenshot](docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DSH:

```bash
dsh plugin --profile <name> add dsh-paper-doc-adapter
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PD-001-unsafe.json`)*


2. Run the bundled quickstart sample (`samples/quickstart/input/PD-001-unsafe.json`) in chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. To reproduce the expected output offline from the repository directory:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs
```

Expected summary: `paper_doc_adapter: 1 issue(s)`, `skipped: 1` (full output in `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Core Capabilities

- **Question completeness & score summation (`PD-001`–`PD-003`)**: Verifies both `questionNo` and `stem` are filled, at least one of `answer` or `explanation` is present, and per-question scores sum to header `totalScore` (default tolerance `0.01`) while flagging blank or non-numeric score cells.
- **Institutional question types & difficulty scales (`PD-004`, `PD-005`)**: `PD-004` checks against your configured question-type list (empty by default, reporting under `skipped`); `PD-005` verifies numeric difficulty within `min`–`max` (default `0`–`1`).
- **Unique IDs & placeholder scanning (`PD-006`–`PD-008`)**: Detects duplicate or missing question IDs (ignoring whitespace to prevent silent overwrites on import), checks knowledge-point tags, and scans stems for template placeholders.
- **Data-driven ruleset**: All 8 rules reside in YAML with load-time citation and severity-cap enforcement; unexecutable rules report transparently under `skipped`.
- **Offline & zero side effects**: Makes no network or model calls, never edits source files, and supports both `native` and `ptc` batch execution.

## How It Works

![dsh-paper-doc-adapter workflow diagram](docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg)

The plugin registers a single tool, `paper_doc_adapter`. It parses a JSON or YAML exam-paper table while retaining original column headers, evaluates `PD-001`–`PD-008` from `rules/paper-doc-adapter.yaml`, and returns structured `issues` (with `locator.row`, `locator.column`, `found`, `expected`, `basis`, and `fix`) alongside `skipped` entries.

## Commands, Tools & UI

| Tool | Purpose | Key Parameters |
|---|---|---|
| `paper_doc_adapter` | Run `PD-001`–`PD-008` structural and score-summation checks on parsed exam papers | `file`, `material` |

See [docs/configuration.md](docs/configuration.md) for all plugin keys (including `maxBytes`), the 8-rule table, rule parameters, and YAML schema examples. The plugin renders through standard DSH tool cards without adding custom UI panels or slash commands.

## Configuration

Plugin keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) can be configured in `cordis.yml` / profile patches. Rule-level parameters (`PD-003` tolerance, `PD-004` question-type list, `PD-005` difficulty range, `PD-008` placeholder terms) live in `rules/paper-doc-adapter.yaml`. See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Reads only user-specified local files (`writes: []`, `network: false`, `external: []`). Makes no network requests, sends no telemetry, and writes nothing to disk (see [PRIVACY.md](PRIVACY.md)).
- **Academic review boundary**: Verifies structural completeness, score arithmetic, and key uniqueness only; it does not evaluate item quality, answer correctness, or assessment validity.
- **No per-type structural parsing**: Does not validate multiple-choice option ranges or fill-in-the-blank slot counts.
- **Size & unconfigured limits**: Subject to `maxBytes` (default 20 MiB); `PD-004` (empty `values`), `PD-006` (missing ID column), and `PD-003` (unparseable `totalScore`) report under `skipped`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Package Manager**: `pnpm@11.7.0`
- **Runtime**: Fully offline local execution on Windows, macOS, and Linux

## Extensions & Advanced Usage

- **Customize question types & difficulty scales**: Copy `rules/paper-doc-adapter.yaml`, populate `values` for `PD-004`, and adjust `min`/`max` for `PD-005` (e.g., `1`–`5` or `0`–`100`), then load via `rulesFile`.
- **Batch directory checks**: Use `ptc` mode when validating large sets of parsed exam papers to amortize schema overhead.

## FAQ

**Q: Why does `PD-006` treat duplicate question IDs as a `warn`?**
A: Duplicate yotta/question-bank IDs can silently overwrite existing questions on import, so `PD-006` flags both duplicates and blank IDs (skipping only if the ID column is absent).

**Q: Will a 0.5-point mismatch between per-question scores and `totalScore` be caught?**
A: Yes. `PD-003` uses a default tolerance of `0.01` and also flags blank or non-numeric score cells row by row.

**Q: Should display row index (`序号`) and question number (`题号`) be separate columns?**
A: Yes. `序号` is used for display row locators, while `题号` (`questionNo`) is checked by `PD-001`.

## Ecosystem & Interoperability

`dsh-paper-doc-adapter` is part of the PerryLink DeepSeek Harness plugin family (99 Apache-2.0 plugins) and pairs with education plugins such as [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check) and [dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check). See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), and [SECURITY.md](SECURITY.md) for more details. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
