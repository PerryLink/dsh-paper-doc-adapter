# Screenshot Storyboard — dsh-paper-doc-adapter

## Existing Visual Assets

| Asset | Role | Notes |
| --- | --- | --- |
| `docs/assets/dsh-paper-doc-adapter-tool-card-2026-12-13.png` | Primary tool card showcase | Referenced in 11-language READMEs and `docs/MARKET-{zh,en}.md` |
| `docs/assets/quickstart.png` | Bundled quickstart output | Shows `samples/quickstart/input/PD-001-unsafe.json` (`1 issue(s)`, `skipped: 1`) |
| `docs/assets/dsh-paper-doc-adapter-flow-v5-light.svg` | Architecture workflow diagram | `parseTable` + `rules/paper-doc-adapter.yaml` (`PD-001`–`PD-008`) evaluation flow |

## Capture Checklist (1440x900, Sanitized)

1. **Tool Card View**: Show `paper_doc_adapter` card running on `samples/quickstart/input/PD-001-unsafe.json` with synthetic exam data only.
2. **Row/Column Locator View**: Highlight `locator.row`, `locator.column`, `found`, `expected`, and `skipped` output.
3. **Rule Customization**: Optional YAML snippet illustrating `PD-004` question-type `values` and `PD-005` difficulty range overrides.
