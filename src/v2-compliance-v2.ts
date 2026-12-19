export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface PaperDocPayload {
  title?: string;
  format?: 'docx' | 'pdf' | 'markdown' | 'latex';
  encoding?: string;
  hasBrokenTables?: boolean;
  hasMissingFigures?: boolean;
  pageCount?: number;
  externalTransmissionRequested?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-paper-doc-adapter';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const PAPER_DOC_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'PDA-001',
    title: '文档标题与受支持格式校验',
    severity: 'error',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
  {
    ruleId: 'PDA-002',
    title: 'UTF-8 编码与图表表格完整性校验',
    severity: 'warning',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluatePaperDocAdapter(
  payload: PaperDocPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];
  const supportedFormats = new Set(['docx', 'pdf', 'markdown', 'latex']);

  if (!payload.title || payload.title.trim().length === 0) {
    findings.push({
      ruleId: 'PDA-001',
      title: '文档标题与受支持格式校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'title',
      message: '缺少文档标题，无法建立标准化文档适配索引。',
    });
  }

  if (!payload.format || !supportedFormats.has(payload.format)) {
    findings.push({
      ruleId: 'PDA-001',
      title: '文档标题与受支持格式校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'format',
      message: '文档格式缺失或不受支持，需为 docx/pdf/markdown/latex 之一。',
    });
  }

  if (payload.encoding && payload.encoding.toLowerCase() !== 'utf-8') {
    findings.push({
      ruleId: 'PDA-002',
      title: 'UTF-8 编码与图表表格完整性校验',
      severity: 'warning',
      source: 'deterministic_rule',
      field: 'encoding',
      message: `检测到非 UTF-8 编码（${payload.encoding}），转换时可能产生乱码。`,
    });
  }

  if (payload.hasBrokenTables || payload.hasMissingFigures) {
    findings.push({
      ruleId: 'PDA-002',
      title: 'UTF-8 编码与图表表格完整性校验',
      severity: 'warning',
      source: 'deterministic_rule',
      field: 'structure',
      message: '存在跨页表格断裂或图表缺失，建议在适配前进行版面修复。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  const hasError = findings.some((f) => f.severity === 'error');
  return {
    plugin: 'dsh-paper-doc-adapter',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !hasError,
    freshnessWarnings: checkRuleFreshness(PAPER_DOC_RULES, now),
    findings,
    disclaimer: '本结果仅为文档格式适配预检参考，不构成正式出版或排版终审结论。',
  };
}
