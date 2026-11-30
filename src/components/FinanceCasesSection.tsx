import React, { useRef, useState } from 'react';
import {
  FINANCE_CASE_STUDIES,
  FINANCE_SUBSECTOR_MATRIX,
} from '../data/financeCasesData';
import { EVIDENCE_TIER_LEGEND } from '../data/reportData';
import { AlertTriangle, ExternalLink, Landmark } from 'lucide-react';
import { TermText } from './TermText';
import { CodeBlock } from './CodeBlock';

interface FinanceCasesSectionProps {
  standaloneMode?: boolean;
  onBackToFullReport?: () => void;
}

export const FinanceCasesSection: React.FC<FinanceCasesSectionProps> = ({
  standaloneMode = false,
  onBackToFullReport,
}) => {
  const [activeCaseId, setActiveCaseId] = useState<string>(FINANCE_CASE_STUDIES[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeCase =
    FINANCE_CASE_STUDIES.find((c) => c.id === activeCaseId) ?? FINANCE_CASE_STUDIES[0];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = FINANCE_CASE_STUDIES.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveCaseId(FINANCE_CASE_STUDIES[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const HeadingTag = standaloneMode ? 'h1' : 'h2';

  return (
    <section
      id="finance-cases"
      className={`py-16 border-b border-stone-200 ${
        standaloneMode ? 'bg-[#FBF9F5] min-h-[calc(100vh-140px)]' : 'bg-[#F7F4EE]'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-amber-800">
              <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {standaloneMode ? '金融行业架构与案例分级专题' : '05. 金融行业架构与案例分级专题'}
              </span>
              {standaloneMode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>独立案例专页视图</span>
                </>
              )}
            </div>
            <HeadingTag
              className={`mt-2 font-editorial font-semibold text-stone-900 text-balance ${
                standaloneMode ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              金融机构与云金融生态 DuckDB 应用与证据分级详解
            </HeadingTag>
            <p className="mt-3 text-[15px] text-stone-600 leading-relaxed">
              <TermText text="金融场景对计算精度、处理时效与合规隔离要求严苛。以下按证据来源分级梳理 5 组典型实践与生态示范，涵盖 Arcesium SwiftLake 开源架构、MotherDuck 自报案例（Byzfunder / FinQore / ATM.com）、量化与 ISO 20022 工具能力以及 AliSQL / pg_duckdb 参考拓扑。" />
            </p>
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3.5 border-t border-stone-200/80 text-xs">
              {EVIDENCE_TIER_LEGEND.map((item) => (
                <div key={item.tier} className="space-y-0.5">
                  <dt className="font-mono font-semibold text-amber-900">{item.tier}</dt>
                  <dd className="text-[11px] text-stone-600 leading-relaxed">{item.meaning}</dd>
                </div>
              ))}
            </dl>
          </div>

          {standaloneMode && onBackToFullReport && (
            <button
              type="button"
              onClick={onBackToFullReport}
              className="px-4 py-2 text-xs font-medium text-stone-800 bg-white border border-stone-300 hover:bg-stone-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              返回完整研究报告
            </button>
          )}
        </div>

        {/* Financial Case Selector Tabs */}
        <div
          role="tablist"
          aria-label="金融行业案例切换"
          className="flex flex-wrap gap-1.5 p-1.5 bg-[#EBE6DF]/70 border border-stone-200 rounded-lg mb-8 w-fit max-w-full"
        >
          {FINANCE_CASE_STUDIES.map((item, idx) => {
            const isSelected = item.id === activeCase.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`fin-tab-${item.id}`}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={isSelected ? `fin-panel-${item.id}` : undefined}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => {
                  setActiveCaseId(item.id);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                  isSelected
                    ? 'bg-white text-stone-900 shadow-sm border border-stone-200/80'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span className="font-mono text-amber-800 mr-1.5">{item.index}.</span>
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Active Financial Case Detail Panel */}
        <div
          id={`fin-panel-${activeCase.id}`}
          role="tabpanel"
          aria-labelledby={`fin-tab-${activeCase.id}`}
          tabIndex={0}
          className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 focus-visible:outline-none"
        >
          {/* Case Header (Zero-Pill unboxed metadata) */}
          <div className="pb-6 border-b border-stone-200">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500">
              <span className="font-semibold text-amber-900">{activeCase.organization}</span>
              <span aria-hidden="true">·</span>
              <span>{activeCase.regionTag}</span>
              <span aria-hidden="true">·</span>
              <span>{activeCase.subSector}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-amber-800">
              <span>证据级别：[{activeCase.evidenceTier}]</span>
              <span className="text-stone-400" aria-hidden="true">·</span>
              <span className="text-stone-500">核验于 {activeCase.verifiedAt}</span>
              <span className="text-stone-400" aria-hidden="true">·</span>
              <a
                href={activeCase.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-sans font-medium text-amber-800 hover:text-amber-700 underline underline-offset-4"
              >
                <span>{activeCase.sourceLabel}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
            <h3 className="mt-2 font-editorial text-xl sm:text-2xl font-semibold text-stone-900 text-balance">
              {activeCase.headline}
            </h3>
            <div className="mt-2 font-mono text-xs text-stone-600">
              规模与边界说明：{activeCase.dataScale}
            </div>
          </div>

          {/* 3-Column Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-b border-stone-200">
            {activeCase.metrics.map((m) => (
              <div key={m.label}>
                <div className="font-mono text-lg sm:text-xl font-semibold text-amber-900 tabular-nums">
                  {m.value}
                </div>
                <div className="mt-1 text-sm font-semibold text-stone-900">
                  {m.label}
                </div>
                <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                  <TermText text={m.context} />
                </p>
              </div>
            ))}
          </div>

          {/* Narrative + Architecture + SQL Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-stone-500 mb-1.5">
                    机构业务背景
                  </h4>
                  <p className="text-xs sm:text-[13px] text-stone-700 leading-relaxed">
                    <TermText text={activeCase.background} />
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-stone-500 mb-1.5">
                    原有架构痛点
                  </h4>
                  <p className="text-xs sm:text-[13px] text-stone-700 leading-relaxed">
                    <TermText text={activeCase.challenge} />
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200/80">
                <h4 className="text-xs font-semibold tracking-wider text-stone-500 mb-2">
                  DuckDB 架构实现路径
                </h4>
                <p className="text-sm text-stone-800 leading-relaxed">
                  <TermText text={activeCase.architectureSolution} />
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-stone-600">
                  {activeCase.keyComponents.map((comp, idx) => (
                    <span key={comp}>
                      <span className="font-mono text-amber-800 mr-1">[{idx + 1}]</span>
                      <TermText text={comp} />
                    </span>
                  ))}
                </div>
              </div>

              {/* Production SQL Pattern */}
              <CodeBlock
                title={activeCase.sqlTitle}
                code={activeCase.sqlCode}
                copyLabel="复制 SQL"
              />
            </div>

            {/* Right Column: Engineering Lessons & Financial Governance */}
            <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-stone-200 lg:pl-8">
              <div className="bg-[#F3EFE7] border border-stone-200 rounded-lg p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-900">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-800 shrink-0" aria-hidden="true" />
                  <span>一线踩坑复盘与金融治理要点</span>
                </div>
                <ul className="mt-3 space-y-3 text-xs sm:text-[13px] text-stone-700 leading-relaxed list-disc pl-4">
                  {activeCase.lessonsAndGovernance.map((lesson) => (
                    <li key={lesson}>
                      <TermText text={lesson} />
                    </li>
                  ))}
                </ul>
              </div>

              {/* Financial Subsector Fit Summary */}
              <div className="border border-stone-200 rounded-lg overflow-hidden">
                <div className="px-4 py-2.5 bg-[#FBF9F5] border-b border-stone-200 text-xs font-semibold text-stone-800">
                  金融细分场景选型速查
                </div>
                <div className="divide-y divide-stone-200 text-xs">
                  {FINANCE_SUBSECTOR_MATRIX.map((row) => (
                    <div key={row.scenario} className="p-3.5 space-y-1">
                      <div className="font-semibold text-stone-900">{row.scenario}</div>
                      <div className="text-amber-900 font-medium">
                        <TermText text={row.recommendedArch} />
                      </div>
                      <div className="text-stone-500 flex flex-wrap gap-x-2">
                        <span>定位：{row.typicalLatency}</span>
                        <span aria-hidden="true">·</span>
                        <span>禁区：{row.notSuitableFor}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
