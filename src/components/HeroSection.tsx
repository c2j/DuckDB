import React from 'react';
import { HERO_KPI_METRICS } from '../data/reportData';
import { ArrowDownRight } from 'lucide-react';
import { TermText } from './TermText';

export const HeroSection: React.FC = () => {
  return (
    <section id="summary" className="pt-12 pb-16 border-b border-stone-200">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Clean unboxed editorial metadata */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 tracking-wide mb-6">
          <span className="font-medium text-amber-800">01. 研究摘要与核心基线</span>
          <span aria-hidden="true">·</span>
          <span>企业数据架构研究系列</span>
          <span aria-hidden="true">·</span>
          <span>2026 年 11 月版</span>
          <span aria-hidden="true">·</span>
          <span>基准版本 DuckDB 1.5.5（附 v2.0+ 前瞻）</span>
          <span aria-hidden="true">·</span>
          <span>MIT 开源协议</span>
        </div>

        {/* 2-Column Hero Split with equal vertical alignment */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-stone-900 leading-[1.2] tracking-tight text-balance">
                DuckDB 企业级应用研究报告：进程内向量化引擎如何重构现代分析栈
              </h1>

              <p className="mt-5 text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl">
                <TermText text="基于 DuckDB 1.5.5（Variegata）生产加固版展开评估：从“将算力推向远端集群”转向“在本地或对象存储边缘直接执行向量化列式计算”。深入剖析生产级湖仓查询、单机 ELT 替代、端侧嵌入式 BI 及金融对账与 AI 特征工程架构。" />
              </p>

              <div className="mt-8 pt-6 border-t border-stone-200/80 max-w-2xl">
                <p className="text-[15px] text-stone-700 leading-[1.8] first-letter:text-4xl first-letter:font-editorial first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-amber-800">
                  <TermText text="过去十年间，企业数据平台普遍默认采用“分布式优先（Distributed-First）”架构；但实际工程实践表明，大量部门级看板与敏捷加工任务单次有效扫描工作集仅在数十 GB 至数 TB 级。随着单台云服务器已普遍具备数十 vCPU、数百 GB 内存及高速 NVMe SSD，DuckDB 1.5.5 凭借零集群嵌入式形态、重构排序引擎、AES-256 文件加密以及 DuckLake 1.0 / Iceberg 原生读写能力，成为中小规模分析与敏捷数据工程的重要候选底座。" />
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#benchmarks"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#FBF9F5] bg-amber-800 hover:bg-amber-900 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span>查看示意负载模型与 TCO 估算</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#governance"
                className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-stone-800 border border-stone-300 hover:border-stone-400 hover:bg-stone-100/70 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                企业选型决策评估
              </a>
            </div>
          </div>

          {/* Right Figure Panel: Technical In-Process Vectorized Pipeline SVG */}
          <div className="lg:col-span-5 flex flex-col">
            <figure className="flex-1 flex flex-col bg-[#F3EFE7] border border-stone-200 rounded-lg overflow-hidden p-4">
              <div className="relative flex-1 min-h-[300px] rounded overflow-hidden bg-[#FBF9F5] border border-stone-200/80 p-3 flex items-center justify-center">
                <svg
                  viewBox="0 0 460 360"
                  role="img"
                  aria-labelledby="fig1-svg-title"
                  className="w-full h-auto max-h-[360px]"
                >
                  <title id="fig1-svg-title">
                    DuckDB 进程内向量化执行管线：2048行向量、Morsel调度、Zero-Copy Arrow与对象存储交互架构图
                  </title>
                  <defs>
                    <marker
                      id="arrow-amber"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto"
                    >
                      <path d="M 0 1 L 8 5 L 0 9 z" fill="#92400E" />
                    </marker>
                    <marker
                      id="arrow-stone"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto"
                    >
                      <path d="M 0 1 L 8 5 L 0 9 z" fill="#57534E" />
                    </marker>
                  </defs>

                  {/* Layer 1 (Top): Zero-Copy Host Runtime */}
                  <rect x="20" y="16" width="420" height="72" rx="6" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="1.2" />
                  <text x="34" y="36" fontSize="10" fontWeight="600" fill="#78716C" fontFamily="monospace">
                    HOST APPLICATION PROCESS (零网络边界 · 同进程内存空间)
                  </text>
                  <rect x="34" y="45" width="122" height="32" rx="4" fill="#F3EFE7" stroke="#D6D3D1" />
                  <text x="95" y="65" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1C1917">
                    Python / PyTorch
                  </text>
                  <rect x="169" y="45" width="122" height="32" rx="4" fill="#F3EFE7" stroke="#D6D3D1" />
                  <text x="230" y="65" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1C1917">
                    Java / SwiftLake
                  </text>
                  <rect x="304" y="45" width="122" height="32" rx="4" fill="#F3EFE7" stroke="#D6D3D1" />
                  <text x="365" y="65" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1C1917">
                    Browser Wasm
                  </text>

                  {/* Bidirectional Arrow Zero-Copy */}
                  <line x1="230" y1="118" x2="230" y2="91" stroke="#92400E" strokeWidth="1.8" markerEnd="url(#arrow-amber)" />
                  <rect x="122" y="96" width="216" height="18" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.8" />
                  <text x="230" y="108" textAnchor="middle" fontSize="10" fontWeight="600" fill="#78350F" fontFamily="monospace">
                    Apache Arrow Zero-Copy Pointer
                  </text>

                  {/* Layer 2 (Center): DuckDB Vectorized Engine */}
                  <rect x="20" y="122" width="420" height="130" rx="6" fill="#F5EFE6" stroke="#B45309" strokeWidth="1.5" />
                  <text x="34" y="143" fontSize="11" fontWeight="700" fill="#78350F">
                    DuckDB 1.5.5 进程内向量化执行引擎
                  </text>
                  <text x="426" y="143" textAnchor="end" fontSize="10" fill="#92400E" fontFamily="monospace">
                    Morsel-Driven · SIMD
                  </text>

                  {/* DataChunk 2048 Vector Block */}
                  <rect x="34" y="154" width="256" height="52" rx="4" fill="#FFFFFF" stroke="#D6D3D1" />
                  <text x="44" y="172" fontSize="11" fontWeight="600" fill="#1C1917">
                    列式 DataChunk（固定 2,048 行）
                  </text>
                  {/* Tiny vector columns */}
                  <rect x="44" y="180" width="52" height="16" rx="2" fill="#FDE68A" stroke="#D97706" strokeWidth="0.7" />
                  <rect x="102" y="180" width="52" height="16" rx="2" fill="#FDE68A" stroke="#D97706" strokeWidth="0.7" />
                  <rect x="160" y="180" width="52" height="16" rx="2" fill="#FDE68A" stroke="#D97706" strokeWidth="0.7" />
                  <text x="220" y="192" fontSize="9.5" fill="#57534E" fontFamily="monospace">
                    → L1 Cache 16KB
                  </text>

                  {/* Out-of-Core Spill Box */}
                  <rect x="300" y="154" width="126" height="52" rx="4" fill="#FFFFFF" stroke="#D6D3D1" />
                  <text x="363" y="172" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1C1917">
                    NVMe 磁盘溢写
                  </text>
                  <text x="363" y="188" textAnchor="middle" fontSize="9.5" fill="#57534E" fontFamily="monospace">
                    Out-of-Core Spill
                  </text>
                  <text x="363" y="200" textAnchor="middle" fontSize="9" fill="#78716C">
                    Sort / Hash 缓冲
                  </text>

                  {/* Footer bar inside engine */}
                  <rect x="34" y="214" width="392" height="26" rx="4" fill="#1C1917" />
                  <text x="230" y="231" textAnchor="middle" fontSize="10" fill="#FDE68A" fontFamily="monospace">
                    k-Way Merge Sort · AES-256-GCM · Zone Map Pruning · ASOF JOIN
                  </text>

                  {/* Arrow Storage -> Engine */}
                  <line x1="230" y1="280" x2="230" y2="255" stroke="#57534E" strokeWidth="1.8" markerEnd="url(#arrow-stone)" />
                  <text x="240" y="272" fontSize="9.5" fill="#57534E" fontFamily="monospace">
                    HTTP Range 列裁剪 / 统计跳过
                  </text>

                  {/* Layer 3 (Bottom): Open Storage Formats */}
                  <rect x="20" y="284" width="420" height="60" rx="6" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="1.2" />
                  <text x="34" y="303" fontSize="10" fontWeight="600" fill="#78716C" fontFamily="monospace">
                    OBJECT STORAGE / LOCAL LAKEHOUSE (S3 · OSS · .duckdb)
                  </text>
                  <rect x="34" y="311" width="122" height="24" rx="4" fill="#F3EFE7" stroke="#D6D3D1" />
                  <text x="95" y="327" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1C1917">
                    Parquet / ZSTD
                  </text>
                  <rect x="169" y="311" width="122" height="24" rx="4" fill="#F3EFE7" stroke="#D6D3D1" />
                  <text x="230" y="327" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1C1917">
                    Iceberg / DuckLake
                  </text>
                  <rect x="304" y="311" width="122" height="24" rx="4" fill="#F3EFE7" stroke="#D6D3D1" />
                  <text x="365" y="327" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1C1917">
                    PG / MySQL ATTACH
                  </text>
                </svg>
              </div>
              <figcaption className="mt-3 text-xs text-stone-500 leading-relaxed font-editorial italic">
                图 1 — 进程内向量化执行管线示意图：向下通过 HTTP Range 与统计裁剪直连对象存储开放格式，内部以 2,048 行 DataChunk 执行向量化算子，向上经 Apache Arrow 实现跨语言零拷贝内存共享。
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Full-Width 4-Column KPI Proof Strip */}
        <div className="mt-14 pt-10 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {HERO_KPI_METRICS.map((kpi) => (
            <div key={kpi.id} className="flex flex-col">
              <span className="font-mono text-2xl sm:text-3xl font-semibold text-stone-900 tabular-nums tracking-tight">
                {kpi.value}
              </span>
              <span className="mt-1.5 text-sm font-semibold text-amber-900">
                {kpi.label}
              </span>
              <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                <TermText text={kpi.context} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
