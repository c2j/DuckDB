import React, { useMemo, useState } from 'react';
import {
  MetricKey,
  ScaleKey,
  WORKLOAD_BENCHMARKS,
  WorkloadKey,
} from '../data/reportData';
import { Calculator, Info } from 'lucide-react';
import { TermText } from './TermText';

const SCALE_OPTIONS: { key: ScaleKey; label: string }[] = [
  { key: '10m', label: '1千万行 · 1.2GB' },
  { key: '100m', label: '1亿行 · 12GB' },
  { key: '1b', label: '10亿行 · 120GB' },
];

const METRIC_OPTIONS: { key: MetricKey; label: string; unit: string }[] = [
  { key: 'latency', label: '示意耗时', unit: '秒 (示意量级)' },
  { key: 'memory', label: '示意内存', unit: 'GB (示意量级)' },
  { key: 'cost', label: '示意月算力估算', unit: 'USD / 月' },
];

export const BenchmarkAndTcoSection: React.FC = () => {
  const [workloadKey, setWorkloadKey] = useState<WorkloadKey>('tpch_agg');
  const [scaleKey, setScaleKey] = useState<ScaleKey>('100m');
  const [metricKey, setMetricKey] = useState<MetricKey>('latency');
  const [chartScaleMode, setChartScaleMode] = useState<'linear' | 'power'>('linear');

  // Smooth Continuous TCO Simulator States
  const [dailyDataGb, setDailyDataGb] = useState<number>(350);
  const [concurrentAnalysts, setConcurrentAnalysts] = useState<number>(12);
  const [currentMonthlySpend, setCurrentMonthlySpend] = useState<number>(4800);

  const activeWorkload =
    WORKLOAD_BENCHMARKS.find((w) => w.key === workloadKey) ?? WORKLOAD_BENCHMARKS[0];
  const activeMetric =
    METRIC_OPTIONS.find((m) => m.key === metricKey) ?? METRIC_OPTIONS[0];

  const sortedEngines = useMemo(() => {
    return [...activeWorkload.engines].sort(
      (a, b) => a.values[scaleKey][metricKey] - b.values[scaleKey][metricKey]
    );
  }, [activeWorkload, scaleKey, metricKey]);

  const maxValue = useMemo(() => {
    const vals = sortedEngines.map((e) => e.values[scaleKey][metricKey]);
    return Math.max(...vals, 1);
  }, [sortedEngines, scaleKey, metricKey]);

  // Smooth continuous estimation model (no discrete threshold cliffs)
  const tcoResult = useMemo(() => {
    // Compute footprint scales continuously with active working set & concurrency
    const estVcpu = Math.min(128, Math.max(8, Math.round(8 + dailyDataGb / 85 + concurrentAnalysts * 0.8)));
    const estRamGb = Math.min(512, Math.max(32, estVcpu * 4));
    const estNvmeGb = Math.max(500, Math.round((dailyDataGb * 1.4) / 100) * 100);

    const computeMonthly = Math.round(110 + dailyDataGb * 0.19 + concurrentAnalysts * 12.5);
    const storageAndRequestsMonthly = Math.round(35 + dailyDataGb * 0.08 + concurrentAnalysts * 2.2);
    const haOpsMonitoringMonthly = Math.round(140 + (dailyDataGb > 1000 ? (dailyDataGb - 1000) * 0.05 : 0) + concurrentAnalysts * 3.5);

    const projectedMonthlyCost = computeMonthly + storageAndRequestsMonthly + haOpsMonitoringMonthly;

    const monthlyDelta = currentMonthlySpend - projectedMonthlyCost;
    const annualDelta = monthlyDelta * 12;
    const deltaPercent =
      currentMonthlySpend > 0
        ? Math.round((monthlyDelta / currentMonthlySpend) * 100)
        : 0;
    const isCostNegative = monthlyDelta < 0;
    const isOverScaleBoundary = dailyDataGb >= 3500 && concurrentAnalysts >= 50;

    let topology = '无状态 K8s Pod（进程内直读 Parquet/Iceberg）+ 对象存储缓存';
    if (isCostNegative) {
      topology = '成本不降反增：当前基础设施估算高于现有支出，不建议仅为降本迁移';
    } else if (isOverScaleBoundary) {
      topology = '触及边界警戒：高工作集（≥3.5TB）叠加高并发（≥50 会话），建议改为 ClickHouse/Doris 服务层或 Spark 协同分流';
    } else if (dailyDataGb > 2000) {
      topology = '弹性多容器工作池（按分区/租户路由）+ Lakehouse 剪枝层';
    } else if (concurrentAnalysts > 35) {
      topology = '多实例无状态 DuckDB API Worker 池 + 只读热缓存层';
    }

    return {
      recommendedSpec: `${estVcpu} vCPU · ${estRamGb} GB RAM · ${estNvmeGb} GB NVMe (连续估算基线)`,
      topology,
      computeMonthly,
      storageAndRequestsMonthly,
      haOpsMonitoringMonthly,
      projectedMonthlyCost,
      annualDelta,
      deltaPercent,
      isCostNegative,
      isOverScaleBoundary,
    };
  }, [dailyDataGb, concurrentAnalysts, currentMonthlySpend]);

  const formatValue = (val: number, key: MetricKey) => {
    if (key === 'latency') return `${val < 1 ? val.toFixed(2) : val.toFixed(1)} s`;
    if (key === 'memory') return `${val.toFixed(1)} GB`;
    return `$${val.toLocaleString('en-US')}`;
  };

  return (
    <section id="benchmarks" className="py-16 border-b border-stone-200 bg-[#F7F4EE]">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section Heading */}
        <div className="max-w-3xl mb-10">
          <span className="text-xs font-medium tracking-wider text-amber-800">
            03. 示意性负载模型与连续 TCO 估算实验室
          </span>
          <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 text-balance">
            跨引擎示意性趋势对比与连续基础设施估算器
          </h2>
          <p className="mt-3 text-[15px] text-stone-600 leading-relaxed">
            <TermText text="下方图表为“示意性架构趋势模型（Illustrative Model）”，旨在直观呈现进程内列存引擎与传统行存、JVM 分布式集群在量级趋势上的结构差异（非独立硬件实测日志；单机 16 vCPU 与 4 节点 Spark 集群算力亦非等价基线）。正式选型采购前请务必基于企业自有脱敏数据执行本地 PoC 测试。" />
          </p>
        </div>

        {/* Illustrative Model Explorer Card */}
        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8">
          {/* Disclaimer Banner */}
          <div className="mb-6 flex items-start gap-2.5 p-3.5 bg-[#FBF9F5] border border-stone-200 rounded-md text-xs text-stone-600 leading-relaxed">
            <Info className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-stone-900">模型口径说明：</strong>
              本区域展示的耗时、内存与月度成本均为结合公开架构特性构造的<strong className="text-stone-900">示意性对比数值</strong>，未包含原始实测日志或冷/热缓存多轮分位数；且 Spark 组为 4 节点 32 vCPU 分布式环境，不可与单机 16 vCPU 直接等比例折算采购决策。
            </span>
          </div>

          {/* Controls Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-stone-200">
            {/* Workload Filter Buttons */}
            <div className="flex flex-wrap gap-1.5 p-1 bg-[#F3EFE7] rounded-md border border-stone-200/80" role="group" aria-label="测试负载类型">
              {WORKLOAD_BENCHMARKS.map((w) => (
                <button
                  key={w.key}
                  type="button"
                  aria-pressed={workloadKey === w.key}
                  onClick={() => setWorkloadKey(w.key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    workloadKey === w.key
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>

            {/* Scale & Metric Selectors */}
            <div className="flex flex-wrap items-center gap-3 max-w-full">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3EFE7] rounded-md border border-stone-200/80 max-w-full" role="group" aria-label="数据量级切换">
                {SCALE_OPTIONS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={scaleKey === s.key}
                    onClick={() => setScaleKey(s.key)}
                    className={`px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      scaleKey === s.key
                        ? 'bg-stone-900 text-[#FBF9F5]'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3EFE7] rounded-md border border-stone-200/80 max-w-full" role="group" aria-label="指标维度切换">
                {METRIC_OPTIONS.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    aria-pressed={metricKey === m.key}
                    onClick={() => setMetricKey(m.key)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      metricKey === m.key
                        ? 'bg-amber-800 text-[#FBF9F5]'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Workload Context & Linear/Power Scale Toggle */}
          <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p className="text-sm text-stone-700 max-w-2xl">
              <TermText text={activeWorkload.description} />
            </p>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="flex items-center gap-1 p-0.5 bg-[#F3EFE7] border border-stone-200 rounded text-[11px]" role="group" aria-label="柱状图比例模式">
                <button
                  type="button"
                  aria-pressed={chartScaleMode === 'linear'}
                  onClick={() => setChartScaleMode('linear')}
                  className={`px-2 py-1 rounded cursor-pointer transition-colors ${
                    chartScaleMode === 'linear'
                      ? 'bg-white text-stone-900 font-medium shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  线性真实比例
                </button>
                <button
                  type="button"
                  aria-pressed={chartScaleMode === 'power'}
                  onClick={() => setChartScaleMode('power')}
                  className={`px-2 py-1 rounded cursor-pointer transition-colors ${
                    chartScaleMode === 'power'
                      ? 'bg-white text-stone-900 font-medium shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  幂律视觉展开
                </button>
              </div>
              <span className="text-xs font-mono text-stone-500 whitespace-nowrap">
                指标：{activeMetric.unit}
              </span>
            </div>
          </div>

          {/* Chart Bars */}
          <div className="mt-6 space-y-4">
            {sortedEngines.map((entry) => {
              const val = entry.values[scaleKey][metricKey];
              const ratio = val / maxValue;
              const widthPct =
                chartScaleMode === 'linear'
                  ? Math.round(ratio * 10000) / 100
                  : Math.max(3, Math.round(Math.pow(ratio, 0.55) * 100));

              return (
                <div
                  key={entry.engine}
                  className={`p-3.5 rounded-md border transition-colors ${
                    entry.isDuckDB
                      ? 'bg-amber-50/50 border-amber-300/80'
                      : 'bg-[#FBF9F5] border-stone-200/70'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          entry.isDuckDB ? 'text-amber-950' : 'text-stone-800'
                        }`}
                      >
                        {entry.engine}
                      </span>
                      <span className="text-xs text-stone-500">
                        · {entry.category}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        entry.isDuckDB ? 'text-amber-800' : 'text-stone-900'
                      }`}
                    >
                      {formatValue(val, metricKey)}
                    </span>
                  </div>

                  {/* Proportional Bar */}
                  <div className="w-full h-2.5 bg-stone-200/70 rounded-sm overflow-hidden">
                    <div
                      className={`h-full rounded-sm transition-all duration-300 ${
                        entry.isDuckDB ? 'bg-amber-700' : 'bg-stone-600'
                      }`}
                      style={{
                        width: `${widthPct}%`,
                        minWidth: chartScaleMode === 'linear' && val > 0 ? '2px' : undefined,
                      }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-stone-500">
                    <TermText text={entry.note} />
                  </p>
                </div>
              );
            })}
          </div>

          {/* Evaluated SQL Snippet Footer */}
          <div className="mt-6 pt-4 border-t border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-stone-500">
            <code className="font-mono text-[11px] text-stone-600 truncate">
              SQL 参照: {activeWorkload.sqlSnippet}
            </code>
            <span className="whitespace-nowrap shrink-0">
              {chartScaleMode === 'linear'
                ? '当前为线性按比例展示（严格反映数值倍数关系）'
                : '当前为幂律视觉映射（r^0.55），仅用于同屏辨识极小值'}
            </span>
          </div>
        </div>

        {/* Continuous Interactive Enterprise TCO & Architecture Estimator */}
        <div className="mt-10 bg-white border border-stone-200 rounded-lg p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-2">
            <Calculator className="w-4 h-4 text-amber-800" aria-hidden="true" />
            <h3 className="font-editorial text-xl font-semibold text-stone-900">
              连续基础设施估算器（示意性预算参考模型）
            </h3>
          </div>
          <p className="text-sm text-stone-600 mb-8">
            采用连续平滑估算函数（无离散跳价），显式拆解计算、对象存储请求及高可用/监控缓冲余量；注意本模型未计入一次性迁移开发、数据治理人力及商业支持许可，仅供架构量级参考。
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 3 Input Sliders */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="slider-data" className="font-medium text-stone-800">
                    日均活跃分析工作集规模
                  </label>
                  <span className="font-mono font-semibold text-amber-800 tabular-nums">
                    {dailyDataGb >= 1000
                      ? `${(dailyDataGb / 1000).toFixed(1)} TB`
                      : `${dailyDataGb} GB`}
                  </span>
                </div>
                <input
                  id="slider-data"
                  type="range"
                  min={50}
                  max={5000}
                  step={50}
                  value={dailyDataGb}
                  onChange={(e) => setDailyDataGb(Number(e.target.value))}
                  className="w-full accent-amber-800 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-stone-400 font-mono mt-1">
                  <span>50 GB</span>
                  <span>2.5 TB</span>
                  <span>5.0 TB</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="slider-users" className="font-medium text-stone-800">
                    团队并发查询用户 / 调度作业数
                  </label>
                  <span className="font-mono font-semibold text-amber-800 tabular-nums">
                    {concurrentAnalysts} 并发会话
                  </span>
                </div>
                <input
                  id="slider-users"
                  type="range"
                  min={2}
                  max={80}
                  step={1}
                  value={concurrentAnalysts}
                  onChange={(e) => setConcurrentAnalysts(Number(e.target.value))}
                  className="w-full accent-amber-800 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-stone-400 font-mono mt-1">
                  <span>2 并发</span>
                  <span>40 并发</span>
                  <span>80 并发</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <label htmlFor="slider-spend" className="font-medium text-stone-800">
                    当前云数仓 / Spark 集群月度支出
                  </label>
                  <span className="font-mono font-semibold text-amber-800 tabular-nums">
                    ${currentMonthlySpend.toLocaleString('en-US')} / 月
                  </span>
                </div>
                <input
                  id="slider-spend"
                  type="range"
                  min={500}
                  max={25000}
                  step={100}
                  value={currentMonthlySpend}
                  onChange={(e) => setCurrentMonthlySpend(Number(e.target.value))}
                  className="w-full accent-amber-800 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-stone-400 font-mono mt-1">
                  <span>$500</span>
                  <span>$12,500</span>
                  <span>$25,000</span>
                </div>
              </div>
            </div>

            {/* Live Computed Output Panel */}
            <div className="lg:col-span-6 bg-[#F3EFE7] border border-stone-200 rounded-lg p-6 space-y-5">
              <div className="grid grid-cols-2 gap-6 pb-5 border-b border-stone-200">
                <div>
                  <div className="text-xs text-stone-500">
                    {tcoResult.isCostNegative ? '示意年度基础设施增支' : '示意年度基础设施差额'}
                  </div>
                  <div
                    className={`mt-1 font-mono text-2xl sm:text-3xl font-semibold tabular-nums ${
                      tcoResult.isCostNegative ? 'text-stone-900' : 'text-amber-900'
                    }`}
                  >
                    {tcoResult.annualDelta < 0
                      ? `+$${Math.abs(tcoResult.annualDelta).toLocaleString('en-US')}`
                      : `$${tcoResult.annualDelta.toLocaleString('en-US')}`}
                  </div>
                  <div className="mt-1 text-xs text-stone-600 tabular-nums">
                    {tcoResult.isCostNegative
                      ? `预估月支出超出当前约 ${Math.abs(tcoResult.deltaPercent)}%（不建议迁移）`
                      : `纯基础设施口径节余约 ${tcoResult.deltaPercent}%（未计迁移人力）`}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-stone-500">连续模型月度预估</div>
                  <div className="mt-1 font-mono text-2xl sm:text-3xl font-semibold text-stone-900 tabular-nums">
                    ${tcoResult.projectedMonthlyCost.toLocaleString('en-US')}
                  </div>
                  <div className="mt-1 text-xs text-stone-600">
                    含算力 + 存储请求 + HA/监控缓冲
                  </div>
                </div>
              </div>

              {(tcoResult.isCostNegative || tcoResult.isOverScaleBoundary) && (
                <div
                  role="status"
                  className="p-3 bg-white border border-amber-400/80 rounded text-xs text-amber-950 leading-relaxed"
                >
                  <span className="font-semibold">选型红线提醒：</span>
                  {tcoResult.isCostNegative
                    ? '在当前低基线预算下，引入独立容器池与 HA 运维缓冲成本高于现有支出，不建议仅为降本迁移。'
                    : '日均活跃工作集 ≥ 3.5TB 且并发 ≥ 50 会话已接近单机进程内生态并发上限，请参考第 07 章选型红线配合 ClickHouse/Doris 或 Spark 协同部署。'}
                </div>
              )}

              {/* Transparent Cost Breakdown */}
              <div className="grid grid-cols-3 gap-3 pb-4 border-b border-stone-200 text-xs">
                <div className="bg-white/80 border border-stone-200/80 rounded p-2.5">
                  <div className="text-stone-500">计算节点估算</div>
                  <div className="mt-1 font-mono font-semibold text-stone-900">
                    ${tcoResult.computeMonthly}/月
                  </div>
                </div>
                <div className="bg-white/80 border border-stone-200/80 rounded p-2.5">
                  <div className="text-stone-500">存储与 API 请求</div>
                  <div className="mt-1 font-mono font-semibold text-stone-900">
                    ${tcoResult.storageAndRequestsMonthly}/月
                  </div>
                </div>
                <div className="bg-white/80 border border-stone-200/80 rounded p-2.5">
                  <div className="text-stone-500">HA/监控/出网余量</div>
                  <div className="mt-1 font-mono font-semibold text-stone-900">
                    ${tcoResult.haOpsMonitoringMonthly}/月
                  </div>
                </div>
              </div>

              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-stone-500">参考节点硬件基线</dt>
                  <dd className="mt-0.5 font-mono text-xs sm:text-sm font-semibold text-stone-900">
                    {tcoResult.recommendedSpec}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">建议生产部署拓扑</dt>
                  <dd className="mt-0.5 text-sm font-medium text-stone-800">
                    {tcoResult.topology}
                  </dd>
                </div>
                <div className="pt-2 border-t border-stone-200/70">
                  <dt className="text-[11px] text-stone-500">系数公式、取整与拓扑阈值说明</dt>
                  <dd className="mt-0.5 text-[11px] text-stone-600 leading-relaxed">
                    连续估算公式：计算 = <code className="font-mono">$110 + 0.19×GB + 12.5×并发</code>；存储与请求 = <code className="font-mono">$35 + 0.08×GB + 2.2×并发</code>；HA/监控 = <code className="font-mono">$140 + max(0, GB−1000)×0.05 + 3.5×并发</code>（近似取整至整美元）。硬件按 1:4 vCPU/RAM 与 100 GB NVMe 粒度取整；推荐拓扑在工作集 &gt;2 TB、并发 &gt;35 会话以及（工作集 ≥3.5 TB 且并发 ≥50）处切换提示。
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
