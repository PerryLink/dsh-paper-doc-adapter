# Paper Document Check (dsh-paper-doc-adapter)

![Tool card showcase](assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png)

## What It Solves

Built for curriculum research, exam authoring, and grading teams, `dsh-paper-doc-adapter` validates JSON or YAML parsed exam-paper tables (paper header plus one row per question) offline against `rules/paper-doc-adapter.yaml` (`PD-001`–`PD-008`), surfacing row- and column-level discrepancies in question completeness, score summation, question types, difficulty ranges, question ID uniqueness, knowledge-point tags, and template placeholders.

## Highlights

- **Completeness & score summation (`PD-001`–`PD-003`)**: Checks required `questionNo` and `stem`, verifies `answer` or `explanation` presence, and sums per-question scores against header `totalScore` (default tolerance `0.01`).
- **Institutional types & difficulty scales (`PD-004`, `PD-005`)**: `PD-004` validates against your configured question-type list (empty by default, reporting under `skipped`); `PD-005` verifies numeric difficulty within `min`–`max` (default `0`–`1`).
- **Unique IDs & placeholder scanning (`PD-006`–`PD-008`)**: Flags duplicate or missing question IDs (such as yotta IDs, preventing silent overwrites on import), checks knowledge-point tagging, and scans stems for template placeholders.
- **Exact row & column locators**: Returns structured `issues` (`locator.row`, `locator.column`, `found`, `expected`, `basis`, `fix`) and transparent `skipped` entries.

## Try This First After Install

> Run this check with the bundled sample and tell me how many issues were found and their severity levels.

![Quickstart output](assets/quickstart.png)

## Permissions & Boundaries

- **Offline & read-only**: Declares `writes: []`, `network: false`, `external: []` — no network requests, no telemetry, no model calls, and no file edits.
- **Generic-table boundary**: Checks structural completeness, score arithmetic, and ID uniqueness only; does not inspect per-question-type internal structure or evaluate item quality or answer correctness.
- **Severity cap**: Because verbatim JY/T 0606 clauses are not bundled, all rules are capped at `warn` or `info`.
