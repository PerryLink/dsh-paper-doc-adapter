import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { describeTablePlugin } from './table-plugin-suite.ts'
import { Config } from '../src/config.ts'
import { parseMaterial, runCheck, SPEC } from '../src/model.ts'
import { buildView } from '../src/view.ts'
import { inject, name, readMaterial, resolvePackageFile, TOOL_NAME } from '../src/index.ts'
import { loadRuleset } from '../src/shared/ruleset.ts'

describeTablePlugin({
  name,
  inject,
  TOOL_NAME,
  resolvePackageFile,
  Config,
  rulesFile: 'rules/paper-doc-adapter.yaml',
  parseMaterial,
  runCheck,
  buildView,
  columnNames: SPEC.columns,
  samples: {
    good: {
          "paperTitle": "某某科目 2026 年模拟试卷",
          "subject": "某某科目",
          "grade": "高二",
          "paperVersion": "2026 版",
          "totalScore": "3",
          "durationMin": "90",
          "rows": [
                {
                      "序号": "1",
                      "题号": "1",
                      "题型": "单选题",
                      "题干": "下列关于……的说法，正确的是（　　）",
                      "选项": "A. ……；B. ……；C. ……；D. ……",
                      "答案": "B",
                      "解析": "本题考查……，依据……，故 B 正确。",
                      "分值": "3",
                      "难度": "0.72",
                      "知识点": "某某章节 某某知识点",
                      "来源": "2026 年某某模拟卷",
                      "题目ID": "YOTTA-2026-0001",
                      "标签": "基础题"
                }
          ]
    },
    unknownColumn: { rows: [{ 备注: '甲' }] },
  },
})

describe('material byte cap (paper)', () => {
  it('rejects a material file and inline text over maxBytes before reading', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'paper-cap-'))
    try {
      const file = path.join(dir, 'material.json')
      await writeFile(file, '{"rows":[{"x":"1"}],"padding":"' + 'x'.repeat(200) + '"}', 'utf8')
      const signal = new AbortController().signal
      await expect(readMaterial(file, undefined, signal, 50)).rejects.toThrow(/过大/u)
      await expect(readMaterial(undefined, 'x'.repeat(200), signal, 50)).rejects.toThrow(/过大/u)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})

describe('rule wording', () => {
  it('PD-002 title matches its presenceAny check', async () => {
    const ruleset = loadRuleset(await readFile(resolvePackageFile('rules/paper-doc-adapter.yaml'), 'utf8'))
    const rule = ruleset.rules.find(item => item.id === 'PD-002')
    expect(rule?.title).toContain('至少')
  })
})
