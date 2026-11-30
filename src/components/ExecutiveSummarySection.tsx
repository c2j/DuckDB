import React from 'react';
import { EXECUTIVE_SUMMARY_FINDINGS } from '../data/reportData';
import { TermText } from './TermText';
import { ArrowUpRight } from 'lucide-react';

export const ExecutiveSummarySection: React.FC = () => {
  const [leadFinding, ...supportingFindings] = EXECUTIVE_SUMMARY_FINDINGS;

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="executive-summary"
      aria-labelledby="executive-summary-heading"
      className="scroll-mt-14 py-14 sm:py-16 border-b border-stone-200 bg-[#F3EFE7]/75"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500">
              <span className="font-medium text-amber-800">执行摘要 · Executive Summary</span>
              <span aria-hidden="true">·</span>
              <span>面向企业架构师与数据平台决策者</span>
              <span aria-hidden="true">·</span>
              <span>五项关键架构结论</span>
            </div>
            <h2
              id="executive-summary-heading"
              className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 text-balance"
            >
              基于架构、负载模型与案例证据的快速决策结论
            </h2>
          </div>

          <a
            href="#governance"
            onClick={(e) => handleJump(e, 'governance')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-900 hover:text-amber-700 underline underline-offset-4 whitespace-nowrap shrink-0 self-start md:self-auto rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            <span>直接进入企业契合度自评清单</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Tier 1: Lead Architectural Verdict */}
        {leadFinding && (
          <article className="bg-[#FBF9F5] border border-amber-700/45 rounded-lg p-6 sm:p-8 mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-stone-500">
                  <span className="font-mono font-semibold text-amber-800">
                    结论 {leadFinding.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-stone-700">{leadFinding.pillar}</span>
                  <span aria-hidden="true">·</span>
                  <span>首要架构判断</span>
                </div>

                <h3 className="mt-2 font-editorial text-xl sm:text-2xl font-semibold text-stone-900 leading-snug text-balance">
                  <TermText text={leadFinding.headline} />
                </h3>

                <p className="mt-3 text-sm sm:text-[15px] text-stone-600 leading-relaxed max-w-3xl">
                  <TermText text={leadFinding.analysis} />
                </p>

                <div className="mt-5 pt-4 border-t border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-[13px] text-stone-800 leading-relaxed">
                    <span className="font-semibold text-stone-900">决策行动：</span>
                    <TermText text={leadFinding.decisionDirective} />
                  </p>
                  <a
                    href={`#${leadFinding.targetSectionId}`}
                    onClick={(e) => handleJump(e, leadFinding.targetSectionId)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:text-amber-700 whitespace-nowrap shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
                  >
                    <span>{leadFinding.targetLinkLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-4 pt-5 lg:pt-0 border-t lg:border-t-0 lg:border-l border-stone-200 lg:pl-8 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-stone-500">核心评估量化阈值</div>
                  <div className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-amber-900 tabular-nums tracking-tight">
                    {leadFinding.metricValue}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-stone-800">
                    {leadFinding.metricLabel}
                  </div>
                </div>
                <p className="mt-4 pt-3 border-t border-stone-200/70 text-[11px] text-stone-500 leading-relaxed">
                  注：第 3 章负载对比为示意性架构趋势模拟，生产切换前请以企业脱敏数据集实测 PoC 校准。
                </p>
              </div>
            </div>
          </article>
        )}

        {/* Tier 2: Supporting 4 Conclusions (2x2 Grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {supportingFindings.map((item) => (
            <article
              key={item.id}
              className="bg-[#FBF9F5] border border-stone-200 rounded-lg p-6 flex flex-col justify-between hover:border-stone-300 transition-colors"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-stone-500">
                    <span className="font-mono font-semibold text-amber-800">
                      结论 {item.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-stone-700">{item.pillar}</span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-amber-900 tabular-nums whitespace-nowrap shrink-0">
                    {item.metricValue}
                  </span>
                </div>

                <h3 className="mt-2.5 font-editorial text-base sm:text-[17px] font-semibold text-stone-900 leading-snug text-balance">
                  <TermText text={item.headline} />
                </h3>

                <div className="mt-1 text-[11px] text-stone-500 font-mono">
                  {item.metricLabel}
                </div>

                <p className="mt-3 text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                  <TermText text={item.analysis} />
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p
                  className={`text-xs leading-relaxed ${
                    item.isRedline ? 'text-amber-950 font-medium' : 'text-stone-800'
                  }`}
                >
                  <span className="font-semibold text-stone-900">
                    {item.isRedline ? '红线边界：' : '决策建议：'}
                  </span>
                  <TermText text={item.decisionDirective} />
                </p>
                <a
                  href={`#${item.targetSectionId}`}
                  onClick={(e) => handleJump(e, item.targetSectionId)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:text-amber-700 whitespace-nowrap shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
                >
                  <span>{item.targetLinkLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
