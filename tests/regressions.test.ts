import { readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ruleset = loadRuleset(await readFile(join(root, 'rules', 'paper-doc-adapter.yaml'), 'utf8'))

function run(material: unknown, overrides?: Record<string, Record<string, unknown>>) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, {
    plugin: 'dsh-paper-doc-adapter',
    checkedAt: '2026-12-12T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    overrides,
  })
}

const of = (report: ReturnType<typeof run>, ruleId: string) => report.issues.filter((issue) => issue.ruleId === ruleId)

describe('structural boundary regressions', () => {
  it('reports an empty stem even when the question number is present', () => {
    const report = run({
      totalScore: '3',
      rows: [{ 题号: '1', 题干: '', 答案: 'B', 解析: '', 分值: '3' }],
    })
    const issues = of(report, 'PD-001')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.found).toContain('stem 为空')
  })

  it('reports blank and unparseable score cells instead of dropping them', () => {
    const report = run({
      totalScore: '9',
      rows: [
        { 题号: '1', 题干: 'x', 答案: 'A', 分值: '9' },
        { 题号: '2', 题干: 'y', 答案: 'B', 分值: '' },
        { 题号: '3', 题干: 'z', 答案: 'C', 分值: '待定' },
      ],
    })
    const issues = of(report, 'PD-003')
    expect(issues).toHaveLength(2)
    expect(issues.map((issue) => issue.found).join(' ')).toContain('为空')
    expect(issues.map((issue) => issue.found).join(' ')).toContain('无法解析')
    expect(report.skipped.find((entry) => entry.rule === 'PD-003')).toBeUndefined()
  })

  it('reports a blank identifier alongside uniqueness', () => {
    const report = run({
      totalScore: '6',
      rows: [
        { 题号: '1', 题干: 'x', 答案: 'A', 分值: '3', 题目ID: 'Y-1' },
        { 题号: '2', 题干: 'y', 答案: 'B', 分值: '3', 题目ID: '' },
      ],
    })
    const issues = of(report, 'PD-006')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.found).toContain('yottaId')
    expect(issues[0]?.found).toContain('为空')
  })

  it('reports an empty question type when values are configured', () => {
    const report = run(
      {
        totalScore: '3',
        rows: [{ 题号: '1', 题干: 'x', 答案: 'A', 分值: '3', 题型: '' }],
      },
      { 'PD-004': { values: ['单选题'] } },
    )
    const issues = of(report, 'PD-004')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.found).toContain('questionType')
    expect(issues[0]?.found).toContain('为空')
  })
})
