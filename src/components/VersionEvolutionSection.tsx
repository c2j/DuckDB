import React from 'react';
import {
  COMMUNITY_ACTIVITY_METRICS,
  FUTURE_RELEASES,
  LICENSE_AND_GOVERNANCE,
  UPGRADE_TIMELINE_MILESTONES,
  V155_HARDENING_HIGHLIGHTS,
  VERSION_UPGRADE_GUIDANCE,
} from '../data/versionEvolutionData';
import { TermText } from './TermText';
import {
  ArrowRight,
  ExternalLink,
  GitCommitHorizontal,
  Milestone,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';

export const VersionEvolutionSection: React.FC = () => {
  return (
    <section
      id="version-evolution"
      className="py-16 border-t border-stone-200 bg-[#FBF9F5]"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section Heading */}
        <div className="max-w-3xl mb-10">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-amber-800">
            <Milestone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>08. 基准升级脉络与后续版本特性简介</span>
          </div>
          <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 text-balance">
            从 1.2 演进至 DuckDB 1.5.5 基准，及 v2.0 LTS / v2.1 后续版本前瞻
          </h2>
          <p className="mt-3 text-[15px] text-stone-600 leading-relaxed">
            <TermText text="本报告研究基线已由早期 v1.2 全面升级至企业生产加固版 DuckDB 1.5.5（Variegata）。以下系统梳理从 v1.3 至 v1.5.5 的核心工程红利，并附上 2026 年下半年已发布的 v1.5.6 / v2.0 LTS（Cinnamon Teal）与 2027 年 v2.1 路线图关键特性简介，供企业制定中长期技术演进策略。" />
          </p>
        </div>

        {/* Part 1: 1.3 -> 1.4 LTS -> 1.5.5 Evolution */}
        <div className="mb-12">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-5">
            <h3 className="font-editorial text-lg font-semibold text-stone-900">
              一、研究基线跃迁：v1.3 → v1.4 LTS → v1.5.5 核心升级亮点
            </h3>
            <span className="text-xs font-mono text-stone-500">
              Evolution Baseline · 2025.05 – 2026.07
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {UPGRADE_TIMELINE_MILESTONES.map((ms) => {
              const isCurrentBaseline = ms.version.includes('1.5.5');
              return (
                <article
                  key={ms.version}
                  className={`rounded-lg border p-5 sm:p-6 flex flex-col justify-between ${
                    isCurrentBaseline
                      ? 'bg-amber-50/40 border-amber-700/60'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-stone-200/80">
                      <div>
                        <span className="font-mono text-base font-bold text-stone-900">
                          {ms.version}
                        </span>
                        <span className="ml-2 font-editorial text-xs italic text-amber-900">
                          “{ms.codename}”
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-stone-500">
                        {ms.releaseDate}
                      </span>
                    </div>

                    <div className="mt-2.5 text-[11px] font-medium text-amber-900">
                      {ms.lifecycle}
                    </div>
                    <h4 className="mt-1 font-editorial text-sm font-semibold text-stone-900 leading-snug">
                      <TermText text={ms.headline} />
                    </h4>

                    <ul className="mt-4 space-y-3 text-xs text-stone-700 leading-relaxed">
                      {ms.highlights.map((h) => (
                        <li
                          key={h.title}
                          className="pt-2.5 border-t border-stone-200/70 first:border-t-0 first:pt-0"
                        >
                          <div className="font-semibold text-stone-900">
                            {h.title}
                          </div>
                          <p className="mt-1 text-stone-600">
                            <TermText text={h.detail} />
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

          {/* v1.5.5 Specific Hardening Strip */}
          <div className="mt-6 bg-[#F3EFE7] border border-stone-200 rounded-lg p-5 sm:p-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-900 mb-4">
              <ShieldCheck className="w-4 h-4 text-amber-800" aria-hidden="true" />
              <span>为什么选择 DuckDB 1.5.5（2026 年 7 月）作为企业生产评估基线？</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {V155_HARDENING_HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="bg-white border border-stone-200 rounded-md p-4"
                >
                  <div className="text-[11px] font-medium text-amber-900">
                    {item.area}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-stone-900 leading-snug">
                    <TermText text={item.title} />
                  </div>
                  <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                    <TermText text={item.detail} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Part 2: Subsequent Versions Overview (v1.5.6, v2.0 LTS, v2.1) */}
        <div className="mb-12">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-5">
            <h3 className="font-editorial text-lg font-semibold text-stone-900">
              二、DuckDB 后续版本特性简介（v1.5.6 延保 · v2.0 LTS · v2.1 路线图）
            </h3>
            <span className="text-xs font-mono text-stone-500">
              Post-1.5.5 Releases &amp; Roadmap · 2026.09 – 2027 H1
            </span>
          </div>

          <div className="space-y-6">
            {FUTURE_RELEASES.map((rel) => {
              const isMajor20 = rel.version.includes('2.0');
              return (
                <article
                  key={rel.version}
                  className={`rounded-lg border p-6 sm:p-7 ${
                    isMajor20
                      ? 'bg-white border-amber-700/70'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 pb-4 border-b border-stone-200">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h4 className="font-editorial text-lg font-semibold text-stone-900">
                        {rel.version}
                      </h4>
                      <span className="text-xs font-editorial italic text-amber-900">
                        {rel.codename}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-stone-500">
                      <span className="font-sans font-medium text-amber-900">
                        {rel.status}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{rel.timeline}</span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-stone-700 leading-relaxed">
                    <TermText text={rel.summary} />
                  </p>

                  <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {rel.features.map((feat) => (
                      <div
                        key={feat.name}
                        className="p-4 bg-[#F7F4EE] border border-stone-200/80 rounded-md"
                      >
                        <div className="flex items-start gap-2 text-xs font-semibold text-stone-900">
                          <GitCommitHorizontal
                            className="w-3.5 h-3.5 text-amber-800 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feat.name}</span>
                        </div>
                        <p className="mt-1.5 text-xs text-stone-600 leading-relaxed pl-5">
                          <TermText text={feat.detail} />
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-200/70 flex items-start gap-2 text-xs text-stone-700 leading-relaxed">
                    <ArrowRight
                      className="w-3.5 h-3.5 text-amber-800 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="font-semibold text-stone-900">架构升级提示：</span>
                      <TermText text={rel.enterpriseNote} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Part 3: Practical Upgrade Decision Strip */}
        <div className="bg-[#F3EFE7] border border-stone-200 rounded-lg p-6">
          <h3 className="font-editorial text-base font-semibold text-stone-900 mb-4">
            三、企业版本选型与跨代升级决策参考
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {VERSION_UPGRADE_GUIDANCE.map((g) => (
              <div
                key={g.profile}
                className="bg-white border border-stone-200 rounded-md p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="text-[11px] text-stone-500">{g.profile}</div>
                  <div className="mt-1 text-sm font-semibold text-amber-900">
                    {g.recommended}
                  </div>
                  <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                    <TermText text={g.rationale} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Part 4: License, Foundation Governance & Community Activity */}
        <div className="mt-12 bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-amber-800">
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                <span>开源合规与生态生命力评估</span>
              </div>
              <h3 className="mt-1.5 font-editorial text-lg sm:text-xl font-semibold text-stone-900">
                四、开源许可（MIT License）、独立基金会治理与社区活跃度
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <a
                href="https://duckdb.foundation"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-amber-800 hover:text-amber-700 font-medium underline underline-offset-4 whitespace-nowrap"
              >
                <span>DuckDB Foundation</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href="https://github.com/duckdb/duckdb"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-amber-800 hover:text-amber-700 font-medium underline underline-offset-4 whitespace-nowrap"
              >
                <span>GitHub 主仓库</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* 4 Community Activity Metrics */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-700 mb-4">
              <Users className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
              <span>核心社区活跃度与全球生态采用指标（2026 年公开可核验口径）</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {COMMUNITY_ACTIVITY_METRICS.map((m) => (
                <div
                  key={m.label}
                  className="bg-[#FBF9F5] border border-stone-200 rounded-md p-4"
                >
                  <div className="font-mono text-lg sm:text-xl font-bold text-amber-900 tabular-nums">
                    {m.value}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-stone-900">
                    {m.label}
                  </div>
                  <p className="mt-1.5 text-[11px] text-stone-600 leading-relaxed">
                    {m.context}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3 License & Governance Pillars */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2 border-t border-stone-200">
            {LICENSE_AND_GOVERNANCE.map((item) => (
              <div key={item.aspect} className="pt-3">
                <div className="text-[11px] font-medium text-amber-800">
                  {item.aspect}
                </div>
                <h4 className="mt-1 text-sm font-semibold text-stone-900">
                  {item.title}
                </h4>
                <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                  <TermText text={item.detail} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
