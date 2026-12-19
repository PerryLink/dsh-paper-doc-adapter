import { describe, it, expect } from 'vitest';
import {
  evaluatePaperDocAdapter,
  checkRuleFreshness,
  PAPER_DOC_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-paper-doc-adapter v2 compliance module', () => {
  it('passes valid UTF-8 document payload with deterministic check', () => {
    const res = evaluatePaperDocAdapter(
      {
        title: '2026年度技术白皮书',
        format: 'docx',
        encoding: 'utf-8',
        hasBrokenTables: false,
        hasMissingFigures: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
    expect(res.freshnessWarnings).toHaveLength(0);
  });

  it('flags missing title, unsupported format, and separates semantic findings', () => {
    const res = evaluatePaperDocAdapter(
      {
        title: '',
        encoding: 'gbk',
        hasBrokenTables: true,
      },
      {
        now: new Date('2026-12-19T00:00:00Z'),
        semanticFindings: [
          {
            ruleId: 'SEM-001',
            title: '语义连贯性提示',
            severity: 'info',
            message: '第三章图表编号存在跳号风险。',
          },
        ],
      }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.some((f) => f.source === 'deterministic_rule' && f.ruleId === 'PDA-001')).toBe(true);
    expect(res.findings.some((f) => f.source === 'semantic_llm' && f.ruleId === 'SEM-001')).toBe(true);
  });

  it('emits freshness warning when low-volatility rule exceeds 365 days', () => {
    const warnings = checkRuleFreshness(PAPER_DOC_RULES, new Date('2028-01-10T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('365');
  });
});
