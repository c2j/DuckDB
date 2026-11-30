import React, { useRef, useState } from 'react';
import { APPENDIX_TOPICS, DeepDiveTopic } from '../data/appendixData';
import { BookOpen } from 'lucide-react';
import { TermText } from './TermText';
import { CodeBlock } from './CodeBlock';

export const AppendixDeepDiveSection: React.FC = () => {
  const [activeTopicId, setActiveTopicId] = useState<DeepDiveTopic['id']>('reconciliation');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const topic =
    APPENDIX_TOPICS.find((t) => t.id === activeTopicId) ?? APPENDIX_TOPICS[0];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = APPENDIX_TOPICS.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveTopicId(APPENDIX_TOPICS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section
      id="appendix-deep-dive"
      className="py-16 border-b border-stone-200 bg-[#FBF9F5]"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header */}
        <div className="max-w-3xl mb-10">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-amber-800">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>06. 附加技术专题说明</span>
          </div>
          <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 text-balance">
            对账、特征计算、RDS DuckDB（含 PolarDB）HTAP 与企业库连通性
          </h2>
          <p className="mt-3 text-[15px] text-stone-600 leading-relaxed">
            <TermText text="针对企业架构落地中最受关注的四大专题——资金对账、特征工程、阿里云 RDS DuckDB（合并 AliSQL 与 PolarDB for DuckDB 的冷热分层、宽表、物化视图、RoaringBitmap 及 DBStack 可行性）与 pg_duckdb 轻量 HTAP，以及 GaussDB/PolarDB/TDSQL 连通性，以下提供工程级拆解。" />
          </p>
        </div>

        {/* 4 Topic Selector Tabs */}
        <div
          role="tablist"
          aria-label="附加技术专题切换"
          className="flex flex-wrap gap-1.5 p-1.5 bg-[#F3EFE7] border border-stone-200 rounded-lg mb-8 w-fit max-w-full"
        >
          {APPENDIX_TOPICS.map((item, idx) => {
            const selected = item.id === topic.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`appendix-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={selected ? `appendix-panel-${item.id}` : undefined}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  setActiveTopicId(item.id);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                  selected
                    ? 'bg-white text-stone-900 shadow-sm border border-stone-200/80'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span className="font-mono text-amber-800 mr-1.5">{item.index}</span>
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Topic Detail Canvas */}
        <div
          id={`appendix-panel-${topic.id}`}
          role="tabpanel"
          aria-labelledby={`appendix-tab-${topic.id}`}
          tabIndex={0}
          className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-8 focus-visible:outline-none"
        >
          {/* Title & Reference Bar */}
          <div className="pb-6 border-b border-stone-200">
            <div className="text-xs text-stone-500">
              验证参考：{topic.referenceCases}
            </div>
            <h3 className="mt-2 font-editorial text-xl sm:text-2xl font-semibold text-stone-900 text-balance">
              {topic.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-amber-900">
              <TermText text={topic.subtitle} />
            </p>
            <p className="mt-4 text-sm sm:text-[15px] text-stone-700 leading-relaxed max-w-4xl">
              <TermText text={topic.leadSummary} />
            </p>
          </div>

          {/* 3-Stage Architecture Pipeline */}
          <div>
            <h4 className="text-xs font-semibold tracking-wider text-stone-500 mb-4">
              核心工程链路与实现机制
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {topic.architectureStages.map((stage) => (
                <div
                  key={stage.step}
                  className="bg-[#FBF9F5] border border-stone-200 rounded-md p-5"
                >
                  <div className="font-mono text-xs font-semibold text-amber-800">
                    {stage.step}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-stone-900">
                    {stage.name}
                  </div>
                  <p className="mt-2 text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                    <TermText text={stage.detail} />
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Engineering Principles & Production Code */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 border-t border-stone-200 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h4 className="text-xs font-semibold tracking-wider text-stone-500">
                关键设计与合规约束要点
              </h4>
              <div className="divide-y divide-stone-200 border-t border-b border-stone-200">
                {topic.engineeringPrinciples.map((p) => (
                  <div key={p.heading} className="py-3.5">
                    <div className="text-sm font-semibold text-stone-900">
                      {p.heading}
                    </div>
                    <p className="mt-1 text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                      <TermText text={p.body} />
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <CodeBlock
                title={topic.codeTitle}
                code={topic.codeSnippet}
                language={topic.codeLang}
                copyLabel="复制代码"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
