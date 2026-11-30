import React, { useRef, useState } from 'react';
import { ENTERPRISE_SCENARIOS, EVIDENCE_TIER_LEGEND } from '../data/reportData';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { TermText } from './TermText';
import { CodeBlock } from './CodeBlock';

export const EnterpriseScenariosSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(ENTERPRISE_SCENARIOS[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const scenario =
    ENTERPRISE_SCENARIOS.find((s) => s.id === selectedId) ?? ENTERPRISE_SCENARIOS[0];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = ENTERPRISE_SCENARIOS.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setSelectedId(ENTERPRISE_SCENARIOS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section id="scenarios" className="py-16 border-b border-stone-200">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-3xl mb-10">
          <span className="text-xs font-medium tracking-wider text-amber-800">
            04. 企业级落地场景与证据分级参考
          </span>
          <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 text-balance">
            五大行业应用模式与证据分级拆解
          </h2>
          <p className="mt-3 text-[15px] text-stone-600 leading-relaxed">
            <TermText text="在企业实际架构演进中，DuckDB 并非用来取代传统 OLTP 核心交易库，而是切入高计算密度或成本敏感的离线/旁路分析链路。所有参考案例均按证据来源明确标示可信等级。" />
          </p>

          {/* 4-Tier Evidence Legend */}
          <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-stone-200/80 text-xs">
            {EVIDENCE_TIER_LEGEND.map((item) => (
              <div key={item.tier} className="space-y-0.5">
                <dt className="font-mono font-semibold text-amber-900">{item.tier}</dt>
                <dd className="text-[11px] text-stone-600 leading-relaxed">{item.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Scenario Selector Tabs */}
        <div
          role="tablist"
          aria-label="企业级应用场景"
          className="flex flex-wrap gap-1.5 p-1.5 bg-[#F3EFE7] border border-stone-200 rounded-lg mb-8 w-fit max-w-full"
        >
          {ENTERPRISE_SCENARIOS.map((item, idx) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`scenario-tab-${item.id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={active ? `scenario-panel-${item.id}` : undefined}
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  setSelectedId(item.id);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                  active
                    ? 'bg-white text-stone-900 shadow-sm border border-stone-200/80'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span className="font-mono text-amber-800 mr-1.5">{item.index}</span>
                {item.industry}
              </button>
            );
          })}
        </div>

        {/* Selected Scenario Detailed Canvas */}
        <div
          id={`scenario-panel-${scenario.id}`}
          role="tabpanel"
          aria-labelledby={`scenario-tab-${scenario.id}`}
          tabIndex={0}
          className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 focus-visible:outline-none"
        >
          {/* Header Kicker & Title (Zero-Pill) */}
          <div className="pb-6 border-b border-stone-200">
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span>场景 {scenario.index}</span>
              <span aria-hidden="true">·</span>
              <span>{scenario.industry}</span>
              <span aria-hidden="true">·</span>
              <span>架构参考模式</span>
            </div>
            <h3 className="mt-2 font-editorial text-xl sm:text-2xl font-semibold text-stone-900">
              {scenario.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
            {/* Narrative & Architecture Details */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h4 className="text-xs font-semibold tracking-wider text-stone-500 mb-2">
                  原有架构痛点
                </h4>
                <p className="text-sm sm:text-[15px] text-stone-700 leading-relaxed">
                  <TermText text={scenario.painPoint} />
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-stone-200/80">
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-stone-500 mb-1.5">
                    核心架构模式
                  </h4>
                  <p className="text-sm font-semibold text-stone-900 leading-snug">
                    <TermText text={scenario.architecturePattern} />
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold tracking-wider text-stone-500 mb-1.5">
                    推荐部署拓扑
                  </h4>
                  <p className="text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                    <TermText text={scenario.deploymentTopology} />
                  </p>
                </div>
              </div>

              {/* SQL Example */}
              <CodeBlock
                title="参考 SQL 模式"
                code={scenario.sqlPattern}
                copyLabel="复制"
              />
            </div>

            {/* Outcomes & Boundary Column */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6 lg:border-l lg:border-stone-200 lg:pl-8">
              <div>
                <h4 className="text-xs font-semibold tracking-wider text-stone-500 mb-4">
                  工程机制与预期收益方向
                </h4>
                <div className="divide-y divide-stone-200 border-t border-b border-stone-200">
                  {scenario.outcomes.map((out) => (
                    <div key={out.metric} className="py-3.5">
                      <div className="font-mono text-base sm:text-lg font-semibold text-amber-900">
                        {out.metric}
                      </div>
                      <p className="mt-1 text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                        {out.detail}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Evidence-Tiered Enterprise Cases */}
                <div className="mt-6">
                  <h4 className="text-xs font-semibold tracking-wider text-stone-500 mb-3">
                    参考案例与证据等级
                  </h4>
                  <div className="space-y-3">
                    {scenario.verifiedCases.map((vc) => (
                      <div key={vc.company} className="pb-3 border-b border-stone-200/70 last:border-b-0 last:pb-0">
                        <div className="text-xs font-semibold text-stone-900">
                          {vc.company}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-amber-800">
                          <span>证据级别：[{vc.evidenceTier}]</span>
                          <span className="text-stone-400">·</span>
                          <span className="text-stone-500">核验于 {vc.verifiedAt}</span>
                        </div>
                        <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                          <TermText text={vc.detail} />
                        </p>
                        <a
                          href={vc.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 hover:text-amber-700 underline underline-offset-4"
                        >
                          <span>出处：{vc.sourceLabel}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Engineering Boundary Callout */}
              <div className="bg-[#F3EFE7] border border-stone-200 rounded-md p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-800 shrink-0" aria-hidden="true" />
                  <span>工程边界与反模式提示</span>
                </div>
                <p className="mt-2 text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                  <TermText text={scenario.boundaryWarning} />
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
