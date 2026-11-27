import React, { useEffect, useMemo, useRef } from 'react';
import {
  ANTI_PATTERN_REDLINES,
  DEPLOYMENT_MODE_COMPARISON,
  ENTERPRISE_DB_CONNECTIVITY_MATRIX,
  ENTERPRISE_SCENARIOS,
  GOLDEN_FIT_RULES,
  HERO_KPI_METRICS,
  PRODUCTION_CONFIG_CHECKLIST,
  RECOMMENDED_SCENARIO_GUIDES,
  RUNTIME_SPEC_PARAMETERS,
} from '../data/reportData';
import { FINANCE_CASE_STUDIES } from '../data/financeCasesData';
import { APPENDIX_TOPICS } from '../data/appendixData';
import {
  COMMUNITY_ACTIVITY_METRICS,
  FUTURE_RELEASES,
  LICENSE_AND_GOVERNANCE,
  VERSION_UPGRADE_GUIDANCE,
} from '../data/versionEvolutionData';
import { AlertCircle, Check, Copy, Download, X } from 'lucide-react';
import { useCopy } from '../hooks/useCopy';

interface ExportBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function buildBriefMarkdown(): string {
  const kpiLines = HERO_KPI_METRICS.map(
    (k) => `- **${k.label}（${k.value}）**：${k.context}`
  ).join('\n');

  const financeLines = FINANCE_CASE_STUDIES.map((c) => {
    const metricsSummary = c.metrics.map((m) => `${m.label}: ${m.value}`).join('；');
    return `- **${c.organization}** [${c.evidenceTier}]：${c.headline}（${metricsSummary}）`;
  }).join('\n');

  const scenarioLines = ENTERPRISE_SCENARIOS.map((s) => {
    const casesText = s.verifiedCases
      .map((vc) => `${vc.company} [${vc.evidenceTier}]`)
      .join('、');
    return `- **${s.index} ${s.industry} — ${s.title}**：${s.architecturePattern}（参考来源：${casesText}）`;
  }).join('\n');

  const goldenLines = GOLDEN_FIT_RULES.map(
    (g) => `${g.title}（${g.metric}）：${g.detail}`
  ).join('；');

  const recLines = RECOMMENDED_SCENARIO_GUIDES.map(
    (r) => `${r.index}. ${r.title}（${r.targetScale}）`
  ).join('；');

  const redlineLines = ANTI_PATTERN_REDLINES.map(
    (a) => `${a.scenario} → 替代方案：${a.alternative}`
  ).join('；');

  const deployLines = DEPLOYMENT_MODE_COMPARISON.map(
    (d) => `  - **${d.dimension}**：进程内 [${d.inProcess}] vs 集中式 [${d.centralized}]`
  ).join('\n');

  const configLines = PRODUCTION_CONFIG_CHECKLIST.map(
    (c) => `\`${c.param}\`：${c.rule}`
  ).join('；');

  const runtimeSpecLines = RUNTIME_SPEC_PARAMETERS.map(
    (s) => `  - **${s.dimension}**：${s.specAndDefault}（边界：${s.performanceAndBoundary}；出处：${s.sourceLabel} ${s.sourceUrl}）`
  ).join('\n');

  const connectivityLines = ENTERPRISE_DB_CONNECTIVITY_MATRIX.map(
    (c) => `  - **${c.database}**：${c.protocolAndConnector}（注意：${c.keyCaveats}；推荐：${c.recommendedPattern}）`
  ).join('\n');

  const appendixLines = APPENDIX_TOPICS.map(
    (t) => `- **${t.index} ${t.tabLabel}**：${t.subtitle}（参考：${t.referenceCases}）`
  ).join('\n');

  const futureLines = FUTURE_RELEASES.map(
    (f) => `- **${f.version} (${f.codename})** [${f.status}]：${f.summary}`
  ).join('\n');

  const guidanceLines = VERSION_UPGRADE_GUIDANCE.map(
    (g) => `- **${g.profile}**：${g.recommended} — ${g.rationale}`
  ).join('\n');

  const licenseLines = LICENSE_AND_GOVERNANCE.map(
    (l) => `- **${l.aspect}（${l.title}）**：${l.detail}`
  ).join('\n');

  const communityLines = COMMUNITY_ACTIVITY_METRICS.map(
    (c) => `**${c.label}**：${c.value}（${c.context}）`
  ).join('；');

  return `# DuckDB 企业级应用研究报告 · 执行简报 (2026.11 · 基于 DuckDB 1.5.5 基准)

> **证据与声明**：本简报由报告正文单源自动生成。第 3 章工作负载图表与 TCO 估算器为“示意性架构趋势模拟（非独立硬件实测日志）”；各企业案例已严格标注证据等级（官方开源文档 / 厂商自报非独立审计 / 二手分享 / 生态示范）。

## 1. 核心架构特征（DuckDB 1.5.5 基线）
${kpiLines}

## 2. 金融行业参考案例与架构模式
${financeLines}

## 3. 五大行业落地场景
${scenarioLines}

## 4. 适用场景、部署模式与生产治理建议
- **黄金适用准则**：${goldenLines}
- **六大推荐场景**：${recLines}
- **四大明确禁区**：${redlineLines}
- **部署模式对比**：
${deployLines}
- **生产配置基线**：${configLines}
- **运行规格参数与工程边界**：
${runtimeSpecLines}
- **企业与信创数据库生态连通性**：
${connectivityLines}

## 5. 附加技术专题（对账 · 特征计算 · RDS DuckDB/PolarDB HTAP · 连通性）
${appendixLines}

## 6. 后续版本特性简介（v1.5.6 · v2.0 LTS · v2.1 路线图）
- **生命周期提示**：DuckDB v1.4 LTS 已于 2026-11-17 结束社区支持（EOL）；v1.5.3 完善 Iceberg MERGE/分区删改并引入 \`quack\` 扩展；\`CONNECT\` SQL 语句属于 DuckDB 2.0 正式能力。
${futureLines}

### 版本选型建议
${guidanceLines}

### 开源许可（License）与社区活跃度
${licenseLines}
- **社区指标**：${communityLines}
`;
}

export const ExportBriefModal: React.FC<ExportBriefModalProps> = ({ isOpen, onClose }) => {
  const { copied, copyError, copyText } = useCopy();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const briefMarkdown = useMemo(() => buildBriefMarkdown(), []);

  // Manage body scroll lock, focus restoration, Escape key & Focus Trap
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = () => {
    void copyText(briefMarkdown);
  };

  const handleDownload = () => {
    const blob = new Blob([briefMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'DuckDB_Enterprise_Research_Brief_2026.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
        className="bg-[#FBF9F5] border border-stone-300 rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <div>
            <h3 id="export-modal-title" className="font-editorial text-lg font-semibold text-stone-900">
              导出研究报告执行简报
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              由正文单一数据源实时生成，含完整证据分级与版本声明
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="p-2 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-200/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          {copyError && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 text-xs text-amber-950 bg-amber-50 border border-amber-300 rounded-md"
            >
              <AlertCircle className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
              <span>当前浏览器环境限制自动写入剪贴板，请直接点击“下载 .md 文件”或手动全选下方内容复制。</span>
            </div>
          )}
          <pre
            tabIndex={0}
            className="p-4 bg-white border border-stone-200 rounded-md text-xs font-mono text-stone-800 whitespace-pre-wrap leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            {briefMarkdown}
          </pre>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-stone-200 bg-[#F3EFE7] rounded-b-lg">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-stone-800 bg-white border border-stone-300 hover:bg-stone-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                <span>已复制文本</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>复制 Markdown</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#FBF9F5] bg-amber-800 hover:bg-amber-900 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>下载 .md 文件</span>
          </button>
        </div>
      </div>
    </div>
  );
};
