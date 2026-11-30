import React, { useMemo, useRef, useState } from 'react';
import {
  ANTI_PATTERN_REDLINES,
  DEPLOYMENT_MODE_COMPARISON,
  ENTERPRISE_DB_CONNECTIVITY_MATRIX,
  FOOTNOTES,
  GOLDEN_FIT_RULES,
  MATRIX_ROWS,
  PRODUCTION_CONFIG_CHECKLIST,
  READINESS_CRITERIA,
  RECOMMENDED_SCENARIO_GUIDES,
  RUNTIME_SPEC_PARAMETERS,
} from '../data/reportData';
import { CheckSquare, ExternalLink, Square } from 'lucide-react';
import { TermText } from './TermText';

type GuideTabKey = 'scenarios' | 'deployment';
const GUIDE_TAB_ORDER: GuideTabKey[] = ['scenarios', 'deployment'];

export const GovernanceDecisionSection: React.FC = () => {
  const [guideTab, setGuideTab] = useState<GuideTabKey>('scenarios');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const guideTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleGuideTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = GUIDE_TAB_ORDER.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setGuideTab(GUIDE_TAB_ORDER[nextIdx]);
      guideTabRefs.current[nextIdx]?.focus();
    }
  };

  const toggleCriterion = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const assessment = useMemo(() => {
    const score = READINESS_CRITERIA.reduce((acc, item) => {
      return checkedIds.includes(item.id) ? acc + item.weight : acc;
    }, 0);

    const hasScale = checkedIds.includes('size_under_5tb');
    const hasWorkload = checkedIds.includes('olap_batch');
    const hasConcurrency = checkedIds.includes('moderate_concurrency');
    const hasOpenFormats = checkedIds.includes('open_formats');
    const hasPointWrites = checkedIds.includes('high_point_writes');
    const hasMassiveQps = checkedIds.includes('massive_shared_qps');
    const hasNegativeTrigger = hasPointWrites || hasMassiveQps;

    if (checkedIds.length === 0) {
      return {
        tier: '请选择左侧业务特征条件',
        badgeText: '等待评估输入',
        summary: '勾选符合贵司当前数据团队实际负载的选项（暂未预选默认项），系统将即时生成生产架构选型建议与治理清单。',
        actions: ['至少选择 1 项数据规模、并发或写入模式特征以生成架构决策建议。'],
      };
    }

    if (!hasNegativeTrigger && hasScale && hasWorkload && hasConcurrency && score >= 60) {
      const matchedLabels = [
        '工作集 1GB–5TB',
        'OLAP/ELT 负载',
        '适中隔离并发',
        ...(hasOpenFormats ? ['Parquet/Iceberg 开放格式'] : []),
      ];
      return {
        tier: '高度契合：推荐全面引入 DuckDB 架构',
        badgeText: '优先采用 · 进程内 / 轻量湖仓',
        summary: `已同时满足「${matchedLabels.join(' + ')}」核心条件且未触发写入或高 QPS 红线，负载落入 DuckDB 甜点区间，可启动中小规模批处理与分析脚本试点迁移。`,
        actions: [
          '为每个 ETL Pod 配置独立 NVMe temp_directory 与 memory_limit（建议物理内存 70%–75%），缓解 OOM 风险（超出限额或临时盘耗尽时仍可能触发 OOM）。',
          hasOpenFormats
            ? '依托已选的 Parquet / Iceberg 开放格式，采用分区覆盖或 DuckLake 替代多容器写同一单文件，规避 Single-Writer 锁争用。'
            : '建议将待分析表逐步归档为 Parquet ZSTD 分区或通过只读 RDS/PG 副本挂载，规避多容器并发写入同一 .duckdb 文件。',
          '使用 dbt-duckdb 或 Python Arrow 接口建立本地与生产环境一致的 SQL 单元测试规范。',
        ],
      };
    }

    if (!hasNegativeTrigger) {
      const missingDims = [
        ...(!hasScale ? ['工作集规模（1GB–5TB）'] : []),
        ...(!hasWorkload ? ['负载类型（复杂聚合/ELT）'] : []),
        ...(!hasConcurrency ? ['并发会话特征'] : []),
      ];
      return {
        tier: '条件尚不完整：建议补充完整维度并开展局部 PoC 验证',
        badgeText: '需补充规模与并发条件',
        summary: `当前未触发高频写入或超大规模高并发红线，但尚未完整覆盖「${missingDims.join('、')}」，暂不直接判定为“全面引入”。建议补齐维度后开展小范围 PoC 验证。`,
        actions: [
          !hasScale
            ? '优先核实单次查询在分区裁剪后的有效扫描数据量是否稳定可控在 1GB – 5TB 单机承载区间。'
            : '已确认工作集在 1GB–5TB 区间内，下一步重点核查集群冷启动耗时与并发调度方式。',
          !hasConcurrency
            ? '确认并发用户规模及 SLA：内部团队/端侧隔离适合进程内 DuckDB，若面向公网千人级高并发须改用 ClickHouse/Doris。'
            : '先选取 1–2 个独立离线统计或特征加工脚本执行容器化对比测试（记录冷/热耗时与内存峰值）。',
          hasOpenFormats
            ? '结合现有的 Parquet/Iceberg 数据，直接验证 HTTP Range 列裁剪与 Zone Map 跳过效果。'
            : '评估核心数据是否适合定期卸载至 S3/OSS Parquet，或以只读方式接入现有业务库。',
        ],
      };
    }

    if (score >= 20) {
      const triggers = [
        ...(hasPointWrites ? ['高频随机单行写入（>500 TPS）'] : []),
        ...(hasMassiveQps ? ['面向外部/千人级高并发（>200 QPS）'] : []),
      ];
      return {
        tier: '混合协同：建议采用 OLTP/高并发服务 + DuckDB 辅库模式',
        badgeText: '混合架构 · 职责隔离',
        summary: `当前存在正面分析需求，但同时触发了「${triggers.join('与')}」红线。切勿用 DuckDB 直接替换在线服务库，而应采用职责隔离的组合架构。`,
        actions: [
          hasPointWrites
            ? '高频单行写入保留在 PostgreSQL/MySQL/GaussDB 等 OLTP 主库，通过 CDC 异步归档至对象存储 Parquet 或只读分析副本。'
            : '使用只读副本或 CDC 管道定期为 DuckDB 提供隔离快照，避免重型扫描干扰业务读写。',
          hasMassiveQps
            ? '千人级高并发实时报表与对外 API 交由 ClickHouse/Doris 承接，DuckDB 专责内部探索、复杂关联与数据科学加工。'
            : '内部数据分析与特征回溯交由进程内 DuckDB 直读开放湖表，降低主库负载。',
          hasOpenFormats
            ? '直接复用 Parquet/Iceberg 湖表构建离线分析与回测层，减少冗余数据搬运。'
            : '建立核心账本定期落盘开放格式（Parquet）的规范，解耦在线与分析算力。',
        ],
      };
    }

    const activeRedlines = [
      ...(hasPointWrites ? ['高频并发随机单行写入（>500 TPS）'] : []),
      ...(hasMassiveQps ? ['高并发公共大屏查询（>200 QPS）'] : []),
    ];
    return {
      tier: '谨慎引入：建议保持现有分布式引擎或 OLTP 数据库',
      badgeText: '触发非典型红线约束',
      summary: `当前勾选特征集中触发了「${activeRedlines.join('与')}」约束，直接以单机嵌入式 DuckDB 作为主引擎将面临文件锁竞争与并发吞吐瓶颈。`,
      actions: [
        hasPointWrites
          ? '高并发随机点查/点写场景应坚守 PostgreSQL / MySQL / GaussDB 等具备细粒度行锁的事务数据库。'
          : '高并发在线读取场景应坚守 ClickHouse / Apache Doris 等支持服务化连接池与多副本负载均衡的引擎。',
        hasMassiveQps
          ? '对外 C 端或千人级看板建议使用服务化 OLAP 集群配合缓存层，不建议由嵌入式进程直接对外响应。'
          : '若仅希望在本地调试与数据科学探索阶段提速，可将 DuckDB 限定于开发者笔记本或离线导出分析副本。',
        '如需 Serverless 托管多用户协作能力，可进一步评估阿里云 RDS DuckDB 只读分析节点或 MotherDuck 等云端控制面方案。',
      ],
    };
  }, [checkedIds]);

  return (
    <section id="governance" className="py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-3xl mb-10">
          <span className="text-xs font-medium tracking-wider text-amber-800">
            07. 适用场景、部署模式与生产治理
          </span>
          <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 text-balance">
            落地建议与部署选型：容器进程内 vs 集中式托管
          </h2>
          <p className="mt-3 text-[15px] text-stone-600 leading-relaxed">
            评估是否引入 DuckDB 取决于“单次有效工作集规模、并发写入模式及数据源位置”。以下提供场景判断准则、部署架构选型对比以及交互式就绪度自检工具。
          </p>

          {/* In-Chapter Quick Sub-Navigation */}
          <nav
            aria-label="第 07 章小节快捷跳转"
            className="mt-5 flex flex-wrap items-center gap-2 text-xs"
          >
            <span className="text-stone-500 font-medium mr-1">本章直达：</span>
            {[
              { id: 'gov-guides', label: '01 部署与红线' },
              { id: 'gov-engines', label: '02 引擎生态位' },
              { id: 'gov-specs', label: '03 运行规格与容量' },
              { id: 'gov-connectivity', label: '04 企业库连通性' },
              { id: 'gov-advisor', label: '05 契合度评估' },
              { id: 'gov-footnotes', label: '06 文献注释' },
            ].map((sub) => (
              <a
                key={sub.id}
                href={`#${sub.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(sub.id)?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-2.5 py-1 bg-[#F3EFE7] hover:bg-stone-200/75 text-stone-700 hover:text-amber-900 border border-stone-200 rounded transition-colors whitespace-nowrap shrink-0"
              >
                {sub.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Interactive Decision Guide Tabs: Scenarios & Redlines vs Deployment Patterns */}
        <div id="gov-guides" className="mb-12">
          <div
            role="tablist"
            aria-label="适用场景与部署模式指南"
            className="flex flex-wrap gap-1.5 p-1.5 bg-[#F3EFE7] border border-stone-200 rounded-lg mb-6 w-fit max-w-full"
          >
            <button
              ref={(el) => {
                guideTabRefs.current[0] = el;
              }}
              id="guide-tab-scenarios"
              type="button"
              role="tab"
              aria-selected={guideTab === 'scenarios'}
              aria-controls={guideTab === 'scenarios' ? 'guide-panel-scenarios' : undefined}
              tabIndex={guideTab === 'scenarios' ? 0 : -1}
              onClick={() => setGuideTab('scenarios')}
              onKeyDown={(e) => handleGuideTabKeyDown(e, 0)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                guideTab === 'scenarios'
                  ? 'bg-white text-stone-900 shadow-sm border border-stone-200/80'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              01. 适用场景与禁区红线
            </button>
            <button
              ref={(el) => {
                guideTabRefs.current[1] = el;
              }}
              id="guide-tab-deployment"
              type="button"
              role="tab"
              aria-selected={guideTab === 'deployment'}
              aria-controls={guideTab === 'deployment' ? 'guide-panel-deployment' : undefined}
              tabIndex={guideTab === 'deployment' ? 0 : -1}
              onClick={() => setGuideTab('deployment')}
              onKeyDown={(e) => handleGuideTabKeyDown(e, 1)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                guideTab === 'deployment'
                  ? 'bg-white text-stone-900 shadow-sm border border-stone-200/80'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              02. 部署模式：容器进程内 vs 集中式 RDS
            </button>
          </div>

          {guideTab === 'scenarios' ? (
            <div
              id="guide-panel-scenarios"
              role="tabpanel"
              aria-labelledby="guide-tab-scenarios"
              tabIndex={0}
              className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-8 focus-visible:outline-none"
            >
              {/* 3 Golden Fit Rules */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8 border-b border-stone-200">
                {GOLDEN_FIT_RULES.map((rule) => (
                  <div key={rule.title}>
                    <div className="font-mono text-lg sm:text-xl font-semibold text-amber-900 tabular-nums">
                      {rule.metric}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-stone-900">
                      {rule.title}
                    </div>
                    <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">
                      <TermText text={rule.detail} />
                    </p>
                  </div>
                ))}
              </div>

              {/* 6 High-ROI Scenarios */}
              <div>
                <h3 className="font-editorial text-lg font-semibold text-stone-900 mb-5">
                  六大高 ROI 推荐落地场景与配置范式
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                  {RECOMMENDED_SCENARIO_GUIDES.map((item) => (
                    <div key={item.index} className="pt-4 border-t border-stone-200">
                      <div className="text-xs font-mono text-amber-800">
                        {item.index} · {item.targetScale}
                      </div>
                      <h4 className="mt-1 text-sm font-semibold text-stone-900">
                        {item.title}
                      </h4>
                      <p className="mt-2 text-xs text-stone-700 leading-relaxed">
                        <TermText text={item.stackRecipe} />
                      </p>
                      <p className="mt-2 text-xs font-medium text-amber-900">
                        <TermText text={`收益：${item.expectedRoi}`} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4 Anti-Pattern Redlines */}
              <div className="pt-6 border-t border-stone-200">
                <h3 className="font-editorial text-lg font-semibold text-stone-900 mb-4">
                  四大“明确不适用”反模式红线与替代引擎
                </h3>
                <div className="overflow-x-auto border border-stone-200 rounded-md">
                  <table className="w-full text-left border-collapse min-w-[680px]">
                    <caption className="sr-only">DuckDB 四大明确不适用反模式红线与替代引擎对照表</caption>
                    <thead>
                      <tr className="bg-[#F3EFE7] border-b border-stone-200 text-xs font-semibold text-stone-700">
                        <th scope="col" className="py-3 px-4 w-[30%]">禁区场景</th>
                        <th scope="col" className="py-3 px-4 w-[42%]">底层瓶颈原因</th>
                        <th scope="col" className="py-3 px-4 w-[28%]">推荐替代方案</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 text-xs text-stone-700">
                      {ANTI_PATTERN_REDLINES.map((red) => (
                        <tr key={red.scenario}>
                          <td className="py-3 px-4 font-semibold text-stone-900">
                            <TermText text={red.scenario} />
                          </td>
                          <td className="py-3 px-4 text-stone-600">
                            <TermText text={red.reason} />
                          </td>
                          <td className="py-3 px-4 font-medium text-amber-900">
                            <TermText text={red.alternative} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div
              id="guide-panel-deployment"
              role="tabpanel"
              aria-labelledby="guide-tab-deployment"
              tabIndex={0}
              className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-8 focus-visible:outline-none"
            >
              <div>
                <h3 className="font-editorial text-lg font-semibold text-stone-900">
                  容器进程内部署（In-Process）vs 集中式托管部署（如阿里云 RDS DuckDB）
                </h3>
                <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                  <TermText text="“容器进程内”是 DuckDB 最原生的云原生主流形态，适合对象存储湖仓与弹性批处理；“集中式 RDS DuckDB”则是专门解决存量事务库慢 SQL 与零改造 HTAP 的托管封装。" />
                </p>
              </div>

              {/* Comparison Table */}
              <div className="overflow-x-auto border border-stone-200 rounded-md">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <caption className="sr-only">容器进程内部署与集中式服务部署模式对比表</caption>
                  <thead>
                    <tr className="bg-[#F3EFE7] border-b border-stone-200 text-xs font-semibold text-stone-700">
                      <th scope="col" className="py-3 px-4 w-[18%]">架构对比维度</th>
                      <th scope="col" className="py-3 px-4 w-[41%] text-amber-950 bg-amber-50/70">
                        容器进程内部署（K8s Pod / Serverless）
                      </th>
                      <th scope="col" className="py-3 px-4 w-[41%]">
                        集中式服务部署（阿里云 RDS DuckDB 含 AliSQL/PolarDB · PG 插件）
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-xs sm:text-[13px] text-stone-700">
                    {DEPLOYMENT_MODE_COMPARISON.map((row) => (
                      <tr key={row.dimension}>
                        <td className="py-3.5 px-4 font-semibold text-stone-900 align-top">
                          {row.dimension}
                        </td>
                        <td className="py-3.5 px-4 bg-amber-50/20 text-stone-800 align-top">
                          <TermText text={row.inProcess} />
                        </td>
                        <td className="py-3.5 px-4 text-stone-700 align-top">
                          <TermText text={row.centralized} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Dual-Mode Best Practice & Production Config Baseline */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
                <div className="lg:col-span-6 bg-[#F3EFE7] border border-stone-200 rounded-md p-5 space-y-3">
                  <h4 className="text-sm font-semibold text-stone-900">
                    企业推荐演进策略：混合双态架构
                  </h4>
                  <ul className="space-y-2 text-xs text-stone-700 leading-relaxed list-disc pl-4">
                    <li>
                      <span className="font-semibold text-stone-900">业务库旁路报表：</span>
                      <TermText text="数据源在 MySQL/PG 且不想维护外部 ETL 时，直接挂接 RDS DuckDB 分析只读节点或启用 pg_duckdb。" />
                    </li>
                    <li>
                      <span className="font-semibold text-stone-900">离线清洗与算法投研：</span>
                      <TermText text="数据源在 OSS/S3 时，采用无状态 K8s Pod 进程内直读 Parquet/Iceberg，跑完即销毁实现极致 TCO。" />
                    </li>
                    <li>
                      <span className="font-semibold text-stone-900">核心避坑红线：</span>
                      <TermText text="切勿把共享 .duckdb 单文件挂在 NFS 上供多容器并发写入；亦不建议从零手搓“单机大服务”硬扛多用户随机并发写。" />
                    </li>
                  </ul>
                </div>

                <div className="lg:col-span-6 border border-stone-200 rounded-md p-5">
                  <h4 className="text-sm font-semibold text-stone-900 mb-3">
                    生产环境强制配置基线
                  </h4>
                  <dl className="space-y-2.5 text-xs">
                    {PRODUCTION_CONFIG_CHECKLIST.map((item) => (
                      <div key={item.param} className="flex flex-col sm:flex-row sm:gap-3 pb-2 border-b border-stone-200/70 last:border-b-0 last:pb-0">
                        <dt className="font-mono font-semibold text-amber-900 sm:w-32 shrink-0">
                          {item.param}
                        </dt>
                        <dd className="text-stone-600 leading-relaxed">
                          <TermText text={item.rule} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Engine Positioning Comparison Table */}
        <div id="gov-engines" className="bg-white border border-stone-200 rounded-lg overflow-hidden mb-12">
          <div className="px-6 py-4 border-b border-stone-200 bg-[#FBF9F5]">
            <h3 className="font-editorial text-lg font-semibold text-stone-900">
              主流数据引擎生态位对照矩阵
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <caption className="sr-only">主流数据引擎生态位对照矩阵</caption>
              <thead>
                <tr className="bg-[#F3EFE7] border-b border-stone-200 text-xs font-semibold text-stone-700">
                  <th scope="col" className="py-3.5 px-4 w-[16%]">架构评估维度</th>
                  <th scope="col" className="py-3.5 px-4 w-[22%] text-amber-950 bg-amber-50/70">
                    DuckDB（进程内 OLAP）
                  </th>
                  <th scope="col" className="py-3.5 px-4 w-[20%]">PostgreSQL（OLTP 行存）</th>
                  <th scope="col" className="py-3.5 px-4 w-[21%]">ClickHouse / Doris（服务化 OLAP）</th>
                  <th scope="col" className="py-3.5 px-4 w-[21%]">Spark / Trino（分布式集群）</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-xs sm:text-[13px] text-stone-700">
                {MATRIX_ROWS.map((row) => (
                  <tr key={row.dimension} className="hover:bg-stone-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-stone-900 align-top">
                      {row.dimension}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-stone-900 bg-amber-50/30 align-top">
                      <TermText text={row.duckdb} />
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 align-top">
                      <TermText text={row.oltp} />
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 align-top">
                      <TermText text={row.olapService} />
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 align-top">
                      <TermText text={row.distributed} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* DuckDB Runtime Specifications & Capacity Boundaries */}
        <div id="gov-specs" className="bg-white border border-stone-200 rounded-lg overflow-hidden mb-12">
          <div className="px-6 py-4 border-b border-stone-200 bg-[#FBF9F5]">
            <h3 className="font-editorial text-lg font-semibold text-stone-900">
              DuckDB 运行规格参数与工程容量边界
            </h3>
            <p className="mt-1 text-xs text-stone-600 leading-relaxed">
              <TermText text="涵盖元数据（Catalog）规模、单库与单字段上限、向量/Row Group 粒度、WAL 写入机制与并发锁边界；实际读写 MB/s 受限于 NVMe 磁盘、CPU 核数与网络 I/O，引擎不预设恒定带宽标称值。" />
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <caption className="sr-only">DuckDB 运行规格参数与工程容量边界表</caption>
              <thead>
                <tr className="bg-[#F3EFE7] border-b border-stone-200 text-xs font-semibold text-stone-700">
                  <th scope="col" className="py-3.5 px-4 w-[18%]">运行规格维度</th>
                  <th scope="col" className="py-3.5 px-4 w-[31%] text-amber-950 bg-amber-50/70">
                    官方机制 / 默认规格
                  </th>
                  <th scope="col" className="py-3.5 px-4 w-[35%]">性能表现、容量上限与治理建议</th>
                  <th scope="col" className="py-3.5 px-4 w-[16%]">官方出处</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-xs sm:text-[13px] text-stone-700">
                {RUNTIME_SPEC_PARAMETERS.map((row) => (
                  <tr key={row.dimension} className="hover:bg-stone-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-stone-900 align-top">
                      <TermText text={row.dimension} />
                    </td>
                    <td className="py-3.5 px-4 font-medium text-stone-900 bg-amber-50/20 align-top">
                      <TermText text={row.specAndDefault} />
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 align-top">
                      <TermText text={row.performanceAndBoundary} />
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <a
                        href={row.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:text-amber-700 underline underline-offset-4"
                      >
                        <span>{row.sourceLabel}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Enterprise & Domestic Cloud DB Connectivity Matrix */}
        <div id="gov-connectivity" className="bg-white border border-stone-200 rounded-lg overflow-hidden mb-12">
          <div className="px-6 py-4 border-b border-stone-200 bg-[#FBF9F5]">
            <h3 className="font-editorial text-lg font-semibold text-stone-900">
              企业与信创数据库生态连通性矩阵（GaussDB · PolarDB · TDSQL · 通用协议）
            </h3>
            <p className="mt-1 text-xs text-stone-600 leading-relaxed">
              <TermText text="汇总 DuckDB 与主流国产云数据库及商业信创库的协议适配边界、认证与分片注意事项及生产级旁路推荐。" />
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <caption className="sr-only">企业与信创数据库生态连通性矩阵</caption>
              <thead>
                <tr className="bg-[#F3EFE7] border-b border-stone-200 text-xs font-semibold text-stone-700">
                  <th scope="col" className="py-3.5 px-4 w-[20%]">数据库与云生态</th>
                  <th scope="col" className="py-3.5 px-4 w-[26%]">协议与连接方式</th>
                  <th scope="col" className="py-3.5 px-4 w-[27%]">认证 / 分片 / 精度注意事项</th>
                  <th scope="col" className="py-3.5 px-4 w-[27%] text-amber-950 bg-amber-50/70">
                    推荐生产接入路径
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-xs sm:text-[13px] text-stone-700">
                {ENTERPRISE_DB_CONNECTIVITY_MATRIX.map((row) => (
                  <tr key={row.database} className="hover:bg-stone-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-stone-900 align-top">
                      <TermText text={row.database} />
                    </td>
                    <td className="py-3.5 px-4 text-stone-700 align-top">
                      <TermText text={row.protocolAndConnector} />
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 align-top">
                      <TermText text={row.keyCaveats} />
                    </td>
                    <td className="py-3.5 px-4 font-medium text-stone-900 bg-amber-50/30 align-top">
                      <TermText text={row.recommendedPattern} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Enterprise Readiness Advisor */}
        <div id="gov-advisor" className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8">
          <div className="pb-6 border-b border-stone-200 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h3 className="font-editorial text-xl font-semibold text-stone-900">
                企业架构契合度交互评估清单
              </h3>
              <p className="mt-1.5 text-sm text-stone-600">
                勾选贵司业务系统的真实约束条件，实时生成落地建议与生产治理要点：
              </p>
            </div>
            {checkedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCheckedIds([])}
                className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-[#F3EFE7] hover:bg-stone-200/70 border border-stone-300 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                清空重选
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
            {/* Checkable Criteria List */}
            <div className="lg:col-span-7 space-y-3">
              {READINESS_CRITERIA.map((criterion) => {
                const isChecked = checkedIds.includes(criterion.id);
                return (
                  <button
                    key={criterion.id}
                    type="button"
                    onClick={() => toggleCriterion(criterion.id)}
                    aria-pressed={isChecked}
                    className={`w-full text-left p-4 rounded-md border transition-colors flex items-start gap-3.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                      isChecked
                        ? 'bg-[#F3EFE7] border-stone-400'
                        : 'bg-[#FBF9F5] border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare
                        className="w-4 h-4 text-amber-800 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-4 h-4 text-stone-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-stone-900">
                        {criterion.label}
                      </div>
                      <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                        {criterion.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Verdict Card */}
            <div className="lg:col-span-5 bg-[#F3EFE7] border border-stone-200 rounded-lg p-6">
              <div className="text-xs font-medium text-amber-900">
                {assessment.badgeText}
              </div>
              <h4 className="mt-1.5 font-editorial text-lg font-semibold text-stone-900">
                {assessment.tier}
              </h4>
              <p className="mt-3 text-xs sm:text-[13px] text-stone-700 leading-relaxed">
                <TermText text={assessment.summary} />
              </p>

              <div className="mt-5 pt-5 border-t border-stone-200">
                <div className="text-xs font-semibold text-stone-800 mb-3">
                  关键生产治理清单
                </div>
                <ul className="space-y-2.5 text-xs text-stone-600 leading-relaxed list-disc pl-4">
                  {assessment.actions.map((act) => (
                    <li key={act}>
                      <TermText text={act} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Institutional Footnotes & Citations */}
        <div id="gov-footnotes" className="mt-14 pt-8 border-t border-stone-200">
          <h3 className="text-xs font-semibold tracking-wider text-stone-500 mb-4">
            研究方法论与文献注释
          </h3>
          <ol className="space-y-3 text-xs text-stone-600 leading-relaxed">
            {FOOTNOTES.map((note) => (
              <li key={note.id} className="flex gap-2.5">
                <span className="font-mono text-stone-400 shrink-0">[{note.id}]</span>
                <div>
                  <span className="font-semibold text-stone-800 mr-1.5">
                    【{note.sourceType}】
                  </span>
                  <span>{note.text}</span>
                  {note.url && (
                    <a
                      href={note.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 ml-2 text-amber-800 hover:text-amber-700 font-medium underline underline-offset-4"
                    >
                      <span>{note.urlLabel ?? note.url}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
