# dsh-paper-doc-adapter 配置与规则参考

本文档汇总 `dsh-paper-doc-adapter` 的插件配置键、规则级参数、8 条内置规则明细及试卷解析材料格式契约。

## 插件配置键（`src/config.ts`）

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/paper-doc-adapter.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用规则会列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `maxBytes` | `number` | `20971520` | 材料文件与规则文件的最大字节数 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-paper-doc-adapter
      name: dsh-paper-doc-adapter
      config:
        disabledRules: [PD-005]
        skipNotes: 见本机构实施细则
```

## 内置规则清单（`rules/paper-doc-adapter.yaml`，版本 `2026.1`）

| 规则 ID | 核对内容 | 严重级 | 依据类型 |
|---|---|---|---|
| `PD-001` | 题号（`questionNo`）与题干（`stem`）均已填写 | `warn` | `derived-from-principle` |
| `PD-002` | 答案（`answer`）或解析（`explanation`）至少填写一项 | `warn` | `derived-from-principle` |
| `PD-003` | 各题分值（`score`）合计等于表头试卷总分（`totalScore`，默认容差 `0.01`） | `warn` | `derived-from-principle` |
| `PD-004` | 题型取值出自本机构口径（出厂 `values` 为空，默认进 `skipped`） | `info` | `institutional-configuration` |
| `PD-005` | 难度系数落在配置区间内（默认 `0`–`1`） | `info` | `institutional-configuration` |
| `PD-006` | 题目标识（如 yotta ID）齐备且唯一（忽略空白字符） | `warn` | `derived-from-principle` |
| `PD-007` | 知识点已标注 | `warn` | `derived-from-principle` |
| `PD-008` | 题干栏不含未替换模板占位符 | `warn` | `derived-from-principle` |

### 规则级参数

- **`PD-003` (`field` / `headerField` / `tolerance`)**：分值栏与表头总分的对应关系，默认容差 `0.01`。
- **`PD-004` (`values`)**：本机构题型口径；出厂为空（进入 `skipped`）。
- **`PD-005` (`min` / `max`)**：难度区间，默认 `0` 到 `1`（如采用 1–5 分制或百分制请修改或停用）。
- **`PD-008` (`terms`)**：模板占位符敏感词列表。

## 材料格式（JSON / YAML）

列名匹配忽略大小写、空格、下划线与连字符；`序号` 作为行显示序号，题号请单独放在 `题号` 列。

```yaml
paperTitle: 某某科目 2026 年模拟试卷
subject: 某某科目
grade: 高二
paperVersion: 2026 版
totalScore: '3'
durationMin: '90'
rows:
  - { 序号: '1', 题号: '1', 题型: 单选题, 题干: 下列关于……的说法，正确的是（　　）,
      选项: A. ……；B. ……；C. ……；D. ……, 答案: B,
      解析: 本题考查……，依据……，故 B 正确。, 分值: '3', 难度: '0.72',
      知识点: 某某章节 某某知识点, 题目ID: YOTTA-2026-0001, 标签: 基础题 }
```
