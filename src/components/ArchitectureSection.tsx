import React, { useRef, useState } from 'react';
import { ARCHITECTURE_MODULES } from '../data/reportData';
import { TermText } from './TermText';
import { CodeBlock } from './CodeBlock';

export const ArchitectureSection: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(ARCHITECTURE_MODULES[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeModule =
    ARCHITECTURE_MODULES.find((m) => m.id === activeId) ?? ARCHITECTURE_MODULES[0];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = ARCHITECTURE_MODULES.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveId(ARCHITECTURE_MODULES[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section id="architecture" className="py-16 border-b border-stone-200">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-3xl mb-10">
          <span className="text-xs font-medium tracking-wider text-amber-800">
            02. 技术内核与架构解析
          </span>
          <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 text-balance">
            单机高吞吐背后的四大工程支柱
          </h2>
          <p className="mt-3 text-[15px] text-stone-600 leading-relaxed">
            DuckDB 并非“为 SQLite 加上列存外壳”，而是从执行器、缓冲区管理器、压缩算法到外部生态连接层完全重写。点击下方模块查看其核心机制与生产级配置模式。
          </p>
        </div>

        {/* Interactive Subsystem Selector Tabs */}
        <div
          role="tablist"
          aria-label="DuckDB 核心架构模块"
          className="flex flex-wrap gap-1.5 p-1.5 bg-[#F3EFE7] border border-stone-200 rounded-lg mb-10 w-fit max-w-full"
        >
          {ARCHITECTURE_MODULES.map((mod, idx) => {
            const isSelected = mod.id === activeModule.id;
            return (
              <button
                key={mod.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`arch-tab-${mod.id}`}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={isSelected ? `arch-panel-${mod.id}` : undefined}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveId(mod.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                  isSelected
                    ? 'bg-white text-stone-900 shadow-sm border border-stone-200/80'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span className="font-mono text-amber-800 mr-1.5">{mod.index}.</span>
                {mod.title.split('（')[0]}
              </button>
            );
          })}
        </div>

        {/* Asymmetric 70 / 30 Editorial Reading Layout */}
        <div
          id={`arch-panel-${activeModule.id}`}
          role="tabpanel"
          aria-labelledby={`arch-tab-${activeModule.id}`}
          tabIndex={0}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start focus-visible:outline-none"
        >
          {/* Main Narrative & Code Column (70%) */}
          <div className="lg:col-span-8 space-y-8">
            <div>
              <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-stone-900">
                {activeModule.index}. {activeModule.title}
              </h3>
              <p className="mt-1 text-sm font-medium text-amber-900">
                <TermText text={activeModule.subtitle} />
              </p>
              <p className="mt-4 text-[15px] text-stone-700 leading-[1.75]">
                <TermText text={activeModule.summary} />
              </p>
            </div>

            {/* 3 Engineering Mechanics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-stone-200">
              {activeModule.mechanics.map((item) => (
                <div key={item.heading} className="space-y-2">
                  <h4 className="text-sm font-semibold text-stone-900">
                    {item.heading}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                    <TermText text={item.detail} />
                  </p>
                </div>
              ))}
            </div>

            {/* Production SQL / Python Pattern Block */}
            <CodeBlock
              title={activeModule.sqlTitle}
              code={activeModule.sqlCode}
              titleClassName="text-xs font-medium text-stone-300 truncate"
            />
          </div>

          {/* Right Editorial Margin Column (30%) */}
          <aside className="lg:col-span-4 space-y-6 lg:border-l lg:border-stone-200 lg:pl-8">
            {/* Margin Note */}
            <div className="bg-[#F3EFE7] border border-stone-200 rounded-lg p-5">
              <div className="text-xs font-mono font-medium text-amber-800">
                {activeModule.marginNote.ref}
              </div>
              <h4 className="mt-1.5 font-editorial text-base font-semibold text-stone-900">
                {activeModule.marginNote.title}
              </h4>
              <p className="mt-2 text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                <TermText text={activeModule.marginNote.body} />
              </p>
            </div>

            {/* Figure 2: Columnar RowGroup + Zone Map Pruning + Arrow Interface SVG */}
            <figure className="bg-white border border-stone-200 rounded-lg p-3.5">
              <div className="rounded overflow-hidden bg-[#FBF9F5] border border-stone-200/80 p-2.5">
                <svg
                  viewBox="0 0 380 272"
                  role="img"
                  aria-labelledby="fig2-svg-title"
                  className="w-full h-auto"
                >
                  <title id="fig2-svg-title">
                    列式存储 Row Group、Zone Map 元数据剪枝与 Arrow 零拷贝内存接口示意图
                  </title>
                  {/* Top: Arrow Zero-Copy Buffer */}
                  <rect x="12" y="10" width="356" height="48" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
                  <text x="190" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#78350F">
                    Apache Arrow C Data Interface（零拷贝）
                  </text>
                  <text x="190" y="48" textAnchor="middle" fontSize="11" fill="#92400E" fontFamily="monospace">
                    仅投射所需列 Col A · Col C → RecordBatch
                  </text>

                  {/* Arrow up from RG */}
                  <path d="M 190 96 L 190 62" stroke="#92400E" strokeWidth="1.8" />
                  <polygon points="190,58 186,65 194,65" fill="#92400E" />

                  {/* Middle: Row Group Container */}
                  <rect x="12" y="98" width="356" height="106" rx="4" fill="#F3EFE7" stroke="#D6D3D1" />
                  <text x="22" y="117" fontSize="11" fontWeight="600" fill="#1C1917">
                    Row Group（122,880 行 = 60 × 2,048 向量）
                  </text>

                  {/* Column Chunks */}
                  <rect x="22" y="126" width="104" height="68" rx="3" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.2" />
                  <text x="74" y="145" textAnchor="middle" fontSize="11" fontWeight="600" fill="#78350F">
                    Col A (DOUBLE)
                  </text>
                  <text x="74" y="163" textAnchor="middle" fontSize="11" fill="#57534E" fontFamily="monospace">
                    ALP 无损浮点
                  </text>
                  <text x="74" y="182" textAnchor="middle" fontSize="11" fontWeight="600" fill="#92400E">
                    HIT · 扫描读取
                  </text>

                  <rect x="138" y="126" width="104" height="68" rx="3" fill="#E7E5E4" stroke="#A8A29E" strokeDasharray="3 2" />
                  <text x="190" y="145" textAnchor="middle" fontSize="11" fontWeight="600" fill="#57534E">
                    Col B (文本)
                  </text>
                  <text x="190" y="163" textAnchor="middle" fontSize="11" fill="#78716C" fontFamily="monospace">
                    FSST / ZSTD
                  </text>
                  <text x="190" y="182" textAnchor="middle" fontSize="11" fill="#78716C">
                    SKIP · 裁剪跳过
                  </text>

                  <rect x="254" y="126" width="104" height="68" rx="3" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.2" />
                  <text x="306" y="145" textAnchor="middle" fontSize="11" fontWeight="600" fill="#78350F">
                    Col C (DECIMAL)
                  </text>
                  <text x="306" y="163" textAnchor="middle" fontSize="11" fill="#57534E" fontFamily="monospace">
                    BitPacking
                  </text>
                  <text x="306" y="182" textAnchor="middle" fontSize="11" fontWeight="600" fill="#92400E">
                    HIT · 扫描读取
                  </text>

                  {/* Bottom: Zone Maps Footer Metadata */}
                  <rect x="12" y="214" width="356" height="46" rx="4" fill="#1C1917" />
                  <text x="22" y="233" fontSize="11" fontWeight="600" fill="#FDE68A" fontFamily="monospace">
                    Zone Map 剪枝: RG#1 [Min..Max] ✗ 整组跳过
                  </text>
                  <text x="22" y="250" fontSize="11" fill="#D6D3D1" fontFamily="monospace">
                    RG#2 [2026-11-01..11-30] ✓ 命中下推
                  </text>
                </svg>
              </div>
              <figcaption className="mt-2.5 text-xs text-stone-500 font-editorial italic leading-relaxed">
                图 2 — 列式压缩页（122,880 行 Row Group）、Zone Map 极值统计剪枝与 Arrow 零拷贝内存接口协同关系。
              </figcaption>
            </figure>

            {/* Editorial Pull Quote */}
            <blockquote className="py-4 border-t border-b border-stone-200">
              <p className="font-editorial italic text-base text-stone-800 leading-relaxed">
                “在单机硬件能力呈指数级跃升的今天，简化数据栈的最有效方式不是增加调度层，而是彻底移除不必要的网络边界。”
              </p>
            </blockquote>
          </aside>
        </div>
      </div>
    </section>
  );
};
