export interface KpiMetric {
  id: string;
  value: string;
  label: string;
  context: string;
}

export interface ExecutiveFinding {
  id: string;
  index: string;
  pillar: string;
  metricValue: string;
  metricLabel: string;
  headline: string;
  analysis: string;
  decisionDirective: string;
  isRedline?: boolean;
  targetSectionId: string;
  targetLinkLabel: string;
}

export interface ArchitectureModule {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  summary: string;
  mechanics: {
    heading: string;
    detail: string;
  }[];
  sqlTitle: string;
  sqlCode: string;
  marginNote: {
    ref: string;
    title: string;
    body: string;
  };
}

export type ScaleKey = '10m' | '100m' | '1b';
export type WorkloadKey = 'tpch_agg' | 'parquet_scan' | 'hash_join' | 'window_ts';
export type MetricKey = 'latency' | 'memory' | 'cost';

export interface BenchmarkEngineEntry {
  engine: string;
  category: string;
  isDuckDB?: boolean;
  values: Record<ScaleKey, {
    latency: number; // illustrative seconds
    memory: number; // illustrative GB
    cost: number; // illustrative USD/month infra estimate
  }>;
  note: string;
}

export interface WorkloadBenchmark {
  key: WorkloadKey;
  label: string;
  description: string;
  sqlSnippet: string;
  engines: BenchmarkEngineEntry[];
}

export type EvidenceTier =
  | 'A · 官方文档/代码可核实'
  | 'B · 厂商/会议自报（非独立审计）'
  | 'C · 二手技术文章转述'
  | 'D · 生态能力示范模式';

export interface EvidenceTierMeta {
  tier: EvidenceTier;
  shortCode: string;
  meaning: string;
}

export const EVIDENCE_TIER_LEGEND: EvidenceTierMeta[] = [
  {
    tier: 'A · 官方文档/代码可核实',
    shortCode: 'Tier A',
    meaning: '来自官方仓库源码、官方文档或可公开访问的官方发行说明，可独立核对技术机制',
  },
  {
    tier: 'B · 厂商/会议自报（非独立审计）',
    shortCode: 'Tier B',
    meaning: '来自云/数据库厂商案例文章或行业会议议程自述性能/成本数据，未经独立第三方审计',
  },
  {
    tier: 'C · 二手技术文章转述',
    shortCode: 'Tier C',
    meaning: '来自技术博客、演讲整理或媒体转载之工程经验描述，保留口径参考标注',
  },
  {
    tier: 'D · 生态能力示范模式',
    shortCode: 'Tier D',
    meaning: '社区开源工具或官方文档演示的标准架构模式，不代表具名机构的背书或生产承诺',
  },
];

export interface EnterpriseCaseItem {
  company: string;
  evidenceTier: EvidenceTier;
  sourceUrl: string;
  sourceLabel: string;
  verifiedAt: string;
  detail: string;
}

export interface EnterpriseScenario {
  id: string;
  index: string;
  industry: string;
  title: string;
  painPoint: string;
  architecturePattern: string;
  deploymentTopology: string;
  sqlPattern: string;
  outcomes: {
    metric: string;
    detail: string;
  }[];
  verifiedCases: EnterpriseCaseItem[];
  boundaryWarning: string;
}

export interface ReadinessCriterion {
  id: string;
  label: string;
  description: string;
  weight: number; // positive = favors DuckDB, negative = favors distributed/OLTP
  category: 'workload' | 'scale' | 'concurrency' | 'ops';
}

export interface FootnoteItem {
  id: string;
  sourceType: string;
  text: string;
  url?: string;
  urlLabel?: string;
}

export const HERO_KPI_METRICS: KpiMetric[] = [
  {
    id: 'vector-width',
    value: '2,048 行',
    label: '固定列式向量块（DataChunk）',
    context: 'DuckDB 源码与 Vector Internals 文档确立的 STANDARD_VECTOR_SIZE = 2,048 粒度，提升 CPU L1 缓存亲和性与 SIMD 吞吐',
  },
  {
    id: 'zero-ops',
    value: '0 节点',
    label: '独立常驻协调集群开销',
    context: '进程内（In-Process）嵌入式启动，消除独立协调器、ZooKeeper 与 JVM 冷启动调度税',
  },
  {
    id: 'spill',
    value: 'Out-of-Core',
    label: '受控磁盘溢写与自适应压缩',
    context: '支持将超内存 Sort/Hash 分区溢写至 NVMe SSD（注：临时盘耗尽或超限仍可能触发 OOM）',
  },
  {
    id: 'security-open',
    value: 'AES-256 + MIT',
    label: '原生库加密与开放生态协议',
    context: 'v1.4+ 支持 ATTACH ENCRYPTION_KEY 静态加密，MIT 开源协议并原生读写 Parquet / Iceberg',
  },
];

export const EXECUTIVE_SUMMARY_FINDINGS: ExecutiveFinding[] = [
  {
    id: 'working-set-economics',
    index: '01',
    pillar: '工作集拐点与算力经济学',
    metricValue: '100 MB – 5 TB',
    metricLabel: '分区剪枝后单次有效扫描区间',
    headline: '中小工作集批处理与湖仓探索可替代常驻集群，消除 JVM 冷启动与空转税',
    analysis:
      '基于第 2–3 章向量化引擎分析与示意性负载模型，单次扫描有效数据在 5 TB 以内的定时 ELT（如 dbt-duckdb）、Parquet/Iceberg 预清洗与探索任务，可通过单机多核与 NVMe Out-of-Core 溢写按任务销毁运行，避免常驻分布式集群开销；当计算节点估算高于现有支出或工作集 ≥ 3.5 TB 且并发 ≥ 50 时，应转由分布式或服务化引擎承载。',
    decisionDirective: '优先选择百 GB 级高频批作业或湖仓前置清洗开展 PoC 替代实测。',
    targetSectionId: 'benchmarks',
    targetLinkLabel: '查看负载模型与 TCO 估算',
  },
  {
    id: 'vectorized-zero-copy',
    index: '02',
    pillar: '内存级互操作效率',
    metricValue: '2,048 行 · Arrow',
    metricLabel: 'L1 缓存固定向量块与零拷贝指针',
    headline: '2,048 行向量管线结合 Arrow 零拷贝桥接，消除 Python/Java 数据搬运税',
    analysis:
      '固定 STANDARD_VECTOR_SIZE = 2,048 粒度配合 Morsel-Driven 调度及 ALP 无损浮点 / FSST 字符串压缩，使过滤与聚合完整驻留 CPU 缓存；借助 Apache Arrow C Data Interface，Java、Polars 与 PyTorch 可同进程零拷贝交换结果，显著降低跨网络 JDBC/ODBC 序列化耗时。',
    decisionDirective: '适用于本地 AI 特征工程、量化回溯与浏览器端 Wasm 嵌入式 BI。',
    targetSectionId: 'architecture',
    targetLinkLabel: '查看架构与压缩机制',
  },
  {
    id: 'dual-mode-deployment',
    index: '03',
    pillar: '双态生产部署格局',
    metricValue: 'In-Process / RDS',
    metricLabel: '无状态容器内嵌与托管列存只读互补',
    headline: '湖仓批流采用“进程内嵌入式”，存量业务库慢 SQL 优选“集中式 RDS DuckDB”',
    analysis:
      '数据已沉淀于 OSS/S3 时，以无状态容器嵌入 DuckDB 搭配 Iceberg/DuckLake 与 BIGINT/DECIMAL 精确分值对账（参考 Arcesium SwiftLake 开源模式）最具弹性；数据仍位于线上 MySQL/PostgreSQL 时，优先评估阿里云 RDS DuckDB 只读分析实例（AliSQL v1.5.2-dev736 / PolarDB 列存）或 pg_duckdb 旁路分流。',
    decisionDirective: '避免手搓共享文件单机大服务，按数据源所在位置选择双态接入。',
    targetSectionId: 'finance-cases',
    targetLinkLabel: '查看金融与云数据库案例',
  },
  {
    id: 'concurrency-redlines',
    index: '04',
    pillar: '并发与锁模型硬边界',
    metricValue: 'Single-Writer',
    metricLabel: '单文件 15 TB+ 上限验证 · 严格单写多读',
    headline: '单写者锁模型明确排斥高并发随机事务写入与公网千级 QPS 共享大屏',
    analysis:
      '官方 Limits 证实单 .duckdb 文件无软件容量上限（已有 15 TB+ 生产实例），String/BLOB 上限 4 GB；但进程内锁严格限制同一本地数据库文件同时仅允许单写者，且原生不支持高并发低延迟行锁，严禁将同一 .duckdb 挂载至 NFS 供多容器并发写入。',
    decisionDirective: '高频单行写（> 500 TPS）留给 OLTP，高并发公网报表（> 200 QPS）交由 ClickHouse/Doris。',
    isRedline: true,
    targetSectionId: 'governance',
    targetLinkLabel: '进入架构契合度自评',
  },
  {
    id: 'version-and-governance',
    index: '05',
    pillar: '版本基线与合规治理',
    metricValue: 'v1.5.5 → v2.0 LTS',
    metricLabel: 'MIT 开源协议 · 荷兰非营利基金会托管',
    headline: '锁定 v1.5.5 或直入 v2.0 LTS 长支持周期，MIT 基金会治理保障零协议锁定',
    analysis:
      'v1.4 LTS 已于 2026-11-17 结束社区支持（EOL），现有系统须规避停服风险；新生产项目推荐以具备 AES-256 静态加密与 Iceberg/DuckLake 成熟支持的 1.5.5 为基线，或直接采用已发布的 v2.0 LTS（至少支持至 2027-10）。核心与 Duck Stack 均采用 MIT 协议且版权归属 Stichting DuckDB Foundation。',
    decisionDirective: '淘汰 v1.4 及更早版本，依据上线周期在 v1.5.5 与 v2.0 LTS 间平滑收敛。',
    targetSectionId: 'version-evolution',
    targetLinkLabel: '查看版本路线与 MIT 治理',
  },
];

export const ARCHITECTURE_MODULES: ArchitectureModule[] = [
  {
    id: 'vectorized',
    index: '01',
    title: '向量化执行引擎（Vectorized Execution）',
    subtitle: '2,048 行固定向量块与 CPU L1/L2 缓存亲和性',
    summary:
      '传统行存数据库采用 Volcano 火山模型（Tuple-at-a-Time），每次 next() 调用产生大量虚函数跳转与指令缓存失效。DuckDB 将数据切分为固定 2,048 行的列式向量（DataChunk），算子在紧凑数组上循环执行，充分发挥现代 CPU SIMD 指令集与多核并行吞吐。',
    mechanics: [
      {
        heading: 'SIMD 友好的批量算子管线',
        detail:
          '过滤、哈希探测、聚合计算均围绕 2,048 元素数组展开，减少分支预测失败（Branch Misprediction）并摊薄调度开销。',
      },
      {
        heading: 'Morsel-Driven 细粒度任务调度',
        detail:
          '采用 HyPer 论文同源的 Morsel 并行调度模型：工作线程动态窃取数据片（Morsel），缓解长尾倾斜（Data Skew），自动利用多核。',
      },
      {
        heading: 'Out-of-Core 自动溢写与重构排序引擎',
        detail:
          '依托 v1.4 重构的 k-路归并排序引擎与 v1.5.5 修复的 TemporaryMemoryManager 锁边界，大表 Sort 与 Hash Join 超出 memory_limit 时可溢写至 NVMe（注：临时盘满或不可溢写算子膨胀仍会 OOM）。',
      },
    ],
    sqlTitle: '查看向量化物理执行计划与线程调度配置',
    sqlCode: `SET threads = 16;
SET memory_limit = '24GB';
SET temp_directory = '/mnt/nvme_tmp/duckdb_spill';

EXPLAIN ANALYZE
SELECT
  region_id,
  date_trunc('month', order_ts) AS month_bucket,
  count(DISTINCT user_id) AS active_buyers,
  sum(net_amount) AS gmv
FROM read_parquet('s3://enterprise-lake/orders/year=2026/*.parquet')
WHERE order_status = 'SETTLED'
GROUP BY ALL;`,
    marginNote: {
      ref: '注 1.1',
      title: '为何是 2,048 行向量？',
      body: '2,048 个 64-bit 数值恰好占用 16KB，能完整驻留于现代 x86/ARM 处理器的 32KB–64KB L1 数据缓存中，避免跨缓存行颠簸。',
    },
  },
  {
    id: 'storage',
    index: '02',
    title: '列式存储、AES-256 加密与 MERGE INTO',
    subtitle: '轻量级事务 ACID、列式压缩与静态落盘安全',
    summary:
      'DuckDB 1.5.5 单文件数据库（.duckdb）将表按 Row Group（默认 122,880 行）组织为列式存储块，在 v1.4+ 引入 AES-256-GCM 全库加密与核心 MERGE INTO Upsert 语法，并在 v1.5.5 修复多 RowGroup 128-bit DECIMAL 统计剪枝问题。',
    mechanics: [
      {
        heading: '自适应列压缩与 AES-256-GCM 文件加密',
        detail:
          '内置 ALP、FSST、Bitpacking 与 RLE 压缩，显著缩减存储体积；支持通过 ATTACH ... (ENCRYPTION_KEY ...) 提供原生 AES-256-GCM 静态加密。',
      },
      {
        heading: 'Zone Maps 统计剪枝与 GEOMETRY 原生类型',
        detail:
          '每个 Row Group 自动记录 Min/Max（含 v1.5.5 修正的 128-bit DECIMAL 精确统计），且 1.5 起空间几何类型 GEOMETRY 直接内置于核心引擎。',
      },
      {
        heading: '乐观 MVCC 事务与 MERGE INTO Upsert',
        detail:
          '支持多读单写快照隔离（Snapshot Isolation）与标准 SQL MERGE INTO 语法（注意 v2.0.1 对多条源行匹配同一目标行恢复了 1.x 行为，执行 SCD2 合并前须保证源表键唯一）。',
      },
    ],
    sqlTitle: '检查单文件列压缩编码分布与 Zone Map 剪枝收益',
    sqlCode: `PRAGMA storage_info('fact_transactions');

-- 导出高压缩比归档至 Parquet ZSTD
COPY (
  SELECT * FROM fact_transactions
  WHERE tx_date >= DATE '2026-01-01'
) TO 's3://archive-bucket/tx_2026.parquet' (
  FORMAT PARQUET,
  COMPRESSION 'ZSTD',
  ROW_GROUP_SIZE 122880
);`,
    marginNote: {
      ref: '注 1.2',
      title: '单文件可移植性与写入限制',
      body: '与 SQLite 类似，整个分析库可为独立物理文件并支持只读快照分发；但写入采用 Single-Writer 锁模型，严禁多容器并发写同一 .duckdb 文件。',
    },
  },
  {
    id: 'zerocopy',
    index: '03',
    title: 'Zero-Copy 生态互通架构',
    subtitle: 'Apache Arrow C Data Interface 与 Python / R / Rust 零拷贝桥接',
    summary:
      '在传统数据分析栈中，把数据从数据库序列化拉取到 Python/Pandas 会消耗大量 CPU 与内存拷贝开销。DuckDB 原生实现 Apache Arrow C Data Interface，可在同一内存地址空间直接扫描 Pandas、Polars、PyArrow 对象。',
    mechanics: [
      {
        heading: 'Replacement Scan 透明替换扫描',
        detail:
          '无需提前导入（ETL/LOAD），DuckDB SQL 可直接在 FROM 子句引用内存中的 Python DataFrame 变量名，执行向量化查询。',
      },
      {
        heading: '零拷贝双向流式输出',
        detail:
          '查询结果通过 `.arrow()` 或 `.pl()` 以 Arrow RecordBatch 指针形式交还给 Polars 或 PyTorch DataLoader，避免内存翻倍。',
      },
      {
        heading: 'WebAssembly 浏览器端沙箱运行',
        detail:
          'DuckDB-Wasm 将 C++ 引擎编译为轻量 WebAssembly 模块，配合 HTTP Range 请求实现浏览器本地直查云端或本地 Parquet 分片。',
      },
    ],
    sqlTitle: 'Python 进程内零拷贝混算 Parquet 与内存 Arrow 表',
    sqlCode: `import duckdb, polars as pl

# 内存中的特征权重表（Zero-Copy 接入）
weights_df = pl.DataFrame({"risk_tier": ["A", "B", "C"], "multiplier": [1.0, 1.45, 2.8]})

# 直接联合查询本地 Parquet 与内存 Polars 对象
result_arrow = duckdb.sql("""
  SELECT t.account_id, t.exposure * w.multiplier AS weighted_risk
  FROM 's3://risk-data/positions_202611.parquet' t
  JOIN weights_df w USING (risk_tier)
  WHERE t.exposure > 50000
""").arrow()`,
    marginNote: {
      ref: '注 1.3',
      title: '打破“双语言税”',
      body: '数据科学家不再需要在 SQL 引擎导出 CSV 再用 Pandas 读取，SQL 的声明式优化器与 Python 生态实现了进程内无缝融合。',
    },
  },
  {
    id: 'lakehouse',
    index: '04',
    title: '开放湖仓直读、Iceberg 1.5.3 与 Quack 协议',
    subtitle: 'Parquet / Iceberg / DuckLake 1.0 / Lance / Quack',
    summary:
      '现代企业数据往往散落在对象存储与在线业务库中。DuckDB 1.5.5 不仅完整支持 v1.5.3 成熟的 Iceberg MERGE 与分区 INSERT/UPDATE（暂未支持 DELETE 与 V3 写入）、DuckLake 1.0 轻量湖仓与 Lance 格式，还内置了 v1.5.3 引入的 quack 核心扩展（HTTP Client-Server 服务端协议，后续在 v2.0 演进为正式 CONNECT 能力）。',
    mechanics: [
      {
        heading: 'HTTP Range 投影与 Iceberg 写更新演进',
        detail:
          '读取远程 Parquet 时通过 HTTP Range 仅拉取 Footer 与目标 Row Group；Iceberg 写入起步于 v1.4，并在 v1.5.3 新增 MERGE INTO 与分区表 INSERT/UPDATE 支持（暂未涵盖 DELETE 与 V3 写特性）。',
      },
      {
        heading: '多源联邦 ATTACH 与 Quack 服务端协议',
        detail:
          '支持单会话 ATTACH PostgreSQL/MySQL 业务库联合查询；v1.5.3 起内置 quack 扩展（quack_serve）探索 HTTP 服务端接入（CONNECT 语句为 2.0 能力）。',
      },
      {
        heading: 'DuckLake 1.0 轻量湖仓与 Lance 支持',
        detail:
          'v1.5.2 稳定的 DuckLake 1.0 新增数据内联、排序表与删除缓冲区；v1.5.1 集成 AI 向量湖格式 Lance，减少对重型 JVM 元数据服务的依赖。',
      },
    ],
    sqlTitle: '跨 PostgreSQL 在线库与 S3 Iceberg 历史湖表联合查询',
    sqlCode: `INSTALL postgres; LOAD postgres;
INSTALL iceberg; LOAD iceberg;

ATTACH 'dbname=core_ledger host=pg-read.internal user=analyst' AS pg_prod (TYPE POSTGRES, READ_ONLY);

SELECT
  pg.customer_segment,
  count(*) AS orders_90d,
  sum(ice.settlement_amt) AS total_settled
FROM pg_prod.public.customers pg
JOIN iceberg_scan('s3://lake-prod/warehouse/settlements') ice
  ON pg.cust_id = ice.cust_id
WHERE ice.tx_date >= current_date - INTERVAL 90 DAY
GROUP BY 1;`,
    marginNote: {
      ref: '注 1.4',
      title: '轻量级湖仓查询层',
      body: '对于单次扫描 TB 级以下的部门级湖仓，单台高配计算节点配合 DuckDB 往往可替代常驻 Trino/Spark 集群（需结合具体并发与数据集 PoC 实测）。',
    },
  },
];

export const WORKLOAD_BENCHMARKS: WorkloadBenchmark[] = [
  {
    key: 'tpch_agg',
    label: '多维分组聚合 (TPC-H Q1)',
    description: '【示意性负载模型】全表扫描后执行多列算术表达式与高基数分组聚合，演示向量化引擎 vs 行存/JVM 集群的量级趋势差异。',
    sqlSnippet: 'SELECT l_returnflag, l_linestatus, sum(l_quantity), sum(l_extendedprice * (1 - l_discount)) FROM lineitem WHERE l_shipdate <= DATE \'1998-09-01\' GROUP BY 1, 2;',
    engines: [
      {
        engine: 'DuckDB 1.5.5 架构模型 (单机 16 vCPU)',
        category: '进程内列存引擎（非等价集群算力）',
        isDuckDB: true,
        values: {
          '10m': { latency: 0.13, memory: 0.7, cost: 140 },
          '100m': { latency: 1.08, memory: 3.1, cost: 280 },
          '1b': { latency: 10.6, memory: 13.4, cost: 580 },
        },
        note: '示意估算：依赖向量化 SIMD 并行且无独立集群冷启动开销（非本地实测日志）',
      },
      {
        engine: 'ClickHouse 24.x 架构模型 (单节点 16 vCPU)',
        category: '服务化列存引擎',
        values: {
          '10m': { latency: 0.19, memory: 1.9, cost: 240 },
          '100m': { latency: 1.45, memory: 6.2, cost: 420 },
          '1b': { latency: 12.8, memory: 21.5, cost: 820 },
        },
        note: '示意估算：单机扫描性能与 DuckDB 同量级，但需常驻服务进程与导入链路',
      },
      {
        engine: 'Apache Spark 3.5 架构模型 (4 节点 32 vCPU)',
        category: '分布式 JVM 引擎（算力与成本基线不同）',
        values: {
          '10m': { latency: 3.8, memory: 18.0, cost: 1150 },
          '100m': { latency: 7.4, memory: 32.0, cost: 1680 },
          '1b': { latency: 22.6, memory: 64.0, cost: 2400 },
        },
        note: '示意估算：4 节点集群总 vCPU 更高，但百 GB 内受 JVM 启动与调度开销影响明显',
      },
      {
        engine: 'PostgreSQL 17 架构模型 (单机 16 vCPU)',
        category: '传统行存事务库',
        values: {
          '10m': { latency: 4.9, memory: 2.6, cost: 260 },
          '100m': { latency: 52.3, memory: 11.4, cost: 480 },
          '1b': { latency: 580.0, memory: 38.0, cost: 920 },
        },
        note: '示意估算：行式存储全表扫描存在明显 I/O 放大，缺少列存压缩与 SIMD 向量化',
      },
      {
        engine: 'Python Pandas 2.2 架构模型 (PyArrow 后端)',
        category: '单机内存数据框',
        values: {
          '10m': { latency: 1.35, memory: 4.1, cost: 140 },
          '100m': { latency: 18.7, memory: 42.5, cost: 520 },
          '1b': { latency: 240.0, memory: 196.0, cost: 1850 },
        },
        note: '示意估算：高基数大表极易触发内存急剧膨胀甚至 OOM',
      },
    ],
  },
  {
    key: 'parquet_scan',
    label: 'S3 Parquet 谓词下推',
    description: '【示意性负载模型】从对象存储读取宽表 Parquet 文件，仅投影 3 列并执行分区与时间过滤。',
    sqlSnippet: 'SELECT account_id, sum(tx_amount) FROM read_parquet(\'s3://lake/tx/*.parquet\') WHERE region = \'APAC\' AND ts >= \'2026-10-01\' GROUP BY 1;',
    engines: [
      {
        engine: 'DuckDB 1.5.5 架构模型 (HTTPFS + 并发预取)',
        category: '进程内列存引擎（非等价集群算力）',
        isDuckDB: true,
        values: {
          '10m': { latency: 0.25, memory: 0.4, cost: 140 },
          '100m': { latency: 1.52, memory: 1.7, cost: 280 },
          '1b': { latency: 12.1, memory: 6.2, cost: 580 },
        },
        note: '示意估算：依托 HTTP Range 与 RowGroup 统计剪枝大幅削减网络传输字节',
      },
      {
        engine: 'ClickHouse 24.x 架构模型 (S3 表引擎)',
        category: '服务化列存引擎',
        values: {
          '10m': { latency: 0.45, memory: 1.2, cost: 240 },
          '100m': { latency: 2.30, memory: 4.1, cost: 420 },
          '1b': { latency: 17.5, memory: 13.4, cost: 820 },
        },
        note: '示意估算：支持外部 Parquet 扫描，强项在导入本地 MergeTree 后高并发查询',
      },
      {
        engine: 'Apache Spark 3.5 架构模型 (4 节点 32 vCPU)',
        category: '分布式 JVM 引擎（算力与成本基线不同）',
        values: {
          '10m': { latency: 4.2, memory: 16.5, cost: 1150 },
          '100m': { latency: 8.9, memory: 28.0, cost: 1680 },
          '1b': { latency: 21.0, memory: 52.0, cost: 2400 },
        },
        note: '示意估算：多节点具备更高并发拉取带宽，在数 TB+ 超大规模场景具横向优势',
      },
      {
        engine: 'PostgreSQL 17 架构模型 (parquet_fdw)',
        category: '传统行存事务库',
        values: {
          '10m': { latency: 6.4, memory: 3.1, cost: 260 },
          '100m': { latency: 68.0, memory: 14.0, cost: 480 },
          '1b': { latency: 690.0, memory: 44.0, cost: 920 },
        },
        note: '示意估算：外部表需逐行转换 Tuple，序列化转换开销大',
      },
      {
        engine: 'Python Pandas 2.2 架构模型 (read_parquet)',
        category: '单机内存数据框',
        values: {
          '10m': { latency: 1.9, memory: 3.8, cost: 140 },
          '100m': { latency: 24.5, memory: 36.0, cost: 520 },
          '1b': { latency: 295.0, memory: 168.0, cost: 1850 },
        },
        note: '示意估算：常需整块物化为内存 DataFrame，受限单机 RAM',
      },
    ],
  },
  {
    key: 'hash_join',
    label: '大表多维 Hash Join',
    description: '【示意性负载模型】事实表（Fact）与维度表（Dim）执行等值多表 Hash Join 并过滤订单。',
    sqlSnippet: 'SELECT d.tier, count(*), avg(f.margin) FROM fact_orders f JOIN dim_customers d ON f.cust_id = d.cust_id WHERE f.channel = \'B2B\' GROUP BY 1;',
    engines: [
      {
        engine: 'DuckDB 1.5.5 架构模型 (Out-of-Core 多表 Join)',
        category: '进程内列存引擎（非等价集群算力）',
        isDuckDB: true,
        values: {
          '10m': { latency: 0.20, memory: 1.0, cost: 140 },
          '100m': { latency: 1.92, memory: 5.4, cost: 280 },
          '1b': { latency: 23.4, memory: 20.5, cost: 580 },
        },
        note: '示意估算：结合 Radix 分区磁盘溢写可在受限内存下运行大表关联',
      },
      {
        engine: 'ClickHouse 24.x 架构模型 (Grace Hash Join)',
        category: '服务化列存引擎',
        values: {
          '10m': { latency: 0.34, memory: 2.4, cost: 240 },
          '100m': { latency: 3.10, memory: 9.8, cost: 420 },
          '1b': { latency: 34.2, memory: 39.0, cost: 820 },
        },
        note: '示意估算：大右表 Join 时需调优 join_algorithm 与内存阈值',
      },
      {
        engine: 'Apache Spark 3.5 架构模型 (4 节点 Sort-Merge)',
        category: '分布式 JVM 引擎（算力与成本基线不同）',
        values: {
          '10m': { latency: 5.1, memory: 20.0, cost: 1150 },
          '100m': { latency: 11.2, memory: 38.0, cost: 1680 },
          '1b': { latency: 31.5, memory: 76.0, cost: 2400 },
        },
        note: '示意估算：跨节点 Shuffle 存在网络序列化成本，10B+ 行规模不可或缺',
      },
      {
        engine: 'PostgreSQL 17 架构模型 (Parallel Hash Join)',
        category: '传统行存事务库',
        values: {
          '10m': { latency: 5.8, memory: 3.2, cost: 260 },
          '100m': { latency: 64.5, memory: 16.5, cost: 480 },
          '1b': { latency: 710.0, memory: 48.0, cost: 920 },
        },
        note: '示意估算：受限于行存页读取带宽，非 OLAP 大表关联强项',
      },
      {
        engine: 'Python Pandas 2.2 架构模型 (pd.merge)',
        category: '单机内存数据框',
        values: {
          '10m': { latency: 2.8, memory: 6.4, cost: 140 },
          '100m': { latency: 41.2, memory: 68.0, cost: 520 },
          '1b': { latency: 380.0, memory: 240.0, cost: 1850 },
        },
        note: '示意估算：索引构建与多份内存拷贝开销大',
      },
    ],
  },
  {
    key: 'window_ts',
    label: '滑动窗口与时序 ASOF Join',
    description: '【示意性负载模型】对报价与成交明细执行 PARTITION BY 滑动窗口聚合及非精确时间戳 ASOF 关联。',
    sqlSnippet: 'SELECT symbol, ts, avg(price) OVER (PARTITION BY symbol ORDER BY ts RANGE BETWEEN INTERVAL 5 MINUTE PRECEDING AND CURRENT ROW) FROM quotes;',
    engines: [
      {
        engine: 'DuckDB 1.5.5 架构模型 (k-Way 排序 + 窗口算子)',
        category: '进程内列存引擎（非等价集群算力）',
        isDuckDB: true,
        values: {
          '10m': { latency: 0.26, memory: 1.2, cost: 140 },
          '100m': { latency: 2.30, memory: 5.9, cost: 280 },
          '1b': { latency: 24.5, memory: 22.8, cost: 580 },
        },
        note: '示意估算：结合线段树窗口优化、v1.4 重写排序与原生 ASOF JOIN',
      },
      {
        engine: 'ClickHouse 24.x 架构模型 (Window + ASOF)',
        category: '服务化列存引擎',
        values: {
          '10m': { latency: 0.42, memory: 2.1, cost: 240 },
          '100m': { latency: 3.60, memory: 8.5, cost: 420 },
          '1b': { latency: 36.8, memory: 31.0, cost: 820 },
        },
        note: '示意估算：同样原生支持 ASOF Join，擅长高并发常驻服务',
      },
      {
        engine: 'Apache Spark 3.5 架构模型 (4 节点 Window Spec)',
        category: '分布式 JVM 引擎（算力与成本基线不同）',
        values: {
          '10m': { latency: 6.2, memory: 22.0, cost: 1150 },
          '100m': { latency: 14.5, memory: 42.0, cost: 1680 },
          '1b': { latency: 44.0, memory: 84.0, cost: 2400 },
        },
        note: '示意估算：全局排序与 Partition Shuffle 延迟相对较高',
      },
      {
        engine: 'PostgreSQL 17 架构模型 (WindowAgg)',
        category: '传统行存事务库',
        values: {
          '10m': { latency: 7.4, memory: 3.8, cost: 260 },
          '100m': { latency: 82.0, memory: 18.0, cost: 480 },
          '1b': { latency: 840.0, memory: 52.0, cost: 920 },
        },
        note: '示意估算：全量排序与行存窗口计算瓶颈较明显',
      },
      {
        engine: 'Python Pandas 2.2 架构模型 (rolling)',
        category: '单机内存数据框',
        values: {
          '10m': { latency: 3.4, memory: 5.9, cost: 140 },
          '100m': { latency: 46.8, memory: 58.0, cost: 520 },
          '1b': { latency: 410.0, memory: 220.0, cost: 1850 },
        },
        note: '示意估算：多分组 rolling 调度开销高',
      },
    ],
  },
];

export const ENTERPRISE_SCENARIOS: EnterpriseScenario[] = [
  {
    id: 'fintech',
    index: '01',
    industry: '金融科技与量化风控',
    title: '高频时序特征回溯与交易对账引擎',
    painPoint:
      '量化投研与风控团队需对大量逐笔行情与订单流水执行时间窗口聚合和 ASOF 非精确时间关联。传统方案依赖重型分布式集群调度或易内存溢出的单机 Pandas 脚本，策略迭代与对账核算的运维成本高。',
    architecturePattern: 'Python/Java 进程内嵌 DuckDB + 共享 NVMe / 对象存储 Parquet 分区',
    deploymentTopology: '在单计算容器/工作站以进程内模式运行，直连只读 S3/OSS 与本地 NVMe 缓存层，通过 Arrow 零拷贝将特征矩阵送入 XGBoost / PyTorch。',
    sqlPattern: `-- 对齐盘口按 seq_id 去重 + 5 秒报价保鲜窗口，计算相对中间价标准 bps 滑点
WITH dedup_quotes AS (
  SELECT symbol, quote_ts, seq_id, bid_price, ask_price
  FROM read_parquet('s3://quant-tick/quotes/2026-11-*.parquet')
  QUALIFY row_number() OVER (PARTITION BY symbol, quote_ts ORDER BY seq_id DESC) = 1
)
SELECT
  o.order_id, o.symbol, o.exec_price,
  q.bid_price, q.ask_price,
  CASE
    WHEN q.quote_ts >= o.exec_ts - INTERVAL '5 seconds' THEN (
      (o.exec_price - (q.bid_price + q.ask_price) / 2.0)
      / nullif((q.bid_price + q.ask_price) / 2.0, 0)
    ) * 10000
    ELSE NULL
  END AS mid_slippage_bps
FROM read_parquet('s3://quant-tick/orders/2026-11-*.parquet') o
ASOF LEFT JOIN dedup_quotes q
  ON o.symbol = q.symbol AND o.exec_ts >= q.quote_ts;`,
    outcomes: [
      { metric: '消除集群排队税', detail: '投研 Notebook 或 Java 微服务进程内直接执行，免去重型集群冷启动等待' },
      { metric: 'Out-of-Core 溢写缓冲', detail: '支持将超内存 Sort/Hash 溢写至本地 NVMe（临时盘满或不可溢写算子超限仍会 OOM）' },
      { metric: 'Arrow 零拷贝直通', detail: '特征结果直接以 Arrow RecordBatch 指针传入模型，避免 CSV 导出序列化开销' },
    ],
    verifiedCases: [
      {
        company: 'Arcesium（SwiftLake 开源桥接工程）',
        evidenceTier: 'A · 官方文档/代码可核实',
        sourceUrl: 'https://github.com/arcesium/swiftlake',
        sourceLabel: 'GitHub: arcesium/swiftlake',
        verifiedAt: '2026-11-27',
        detail: '在 Java 服务内嵌 DuckDB + Apache Iceberg，开源 SwiftLake 库支持单节点快照读、Hidden Partitioning 与 SCD1/SCD2 增量合并（注：该仓库最近推送为 2025-08-13，仅 35 Stars，引入前须评估长期维护归属）。',
      },
      {
        company: 'FinQore & ATM.com（MotherDuck 公开案例）',
        evidenceTier: 'B · 厂商/会议自报（非独立审计）',
        sourceUrl: 'https://motherduck.com/case-studies/finqore/',
        sourceLabel: 'MotherDuck Case Studies: FinQore / ATM.com',
        verifiedAt: '2026-11-27',
        detail: 'MotherDuck 案例自报：FinQore 财务管线从 Postgres 迁移后由 8 小时缩短至 8 分钟（60×）；ATM.com 从 SingleStore 迁出后分析基础设施支出降至原 35%–40%（均未经独立第三方审计）。',
      },
    ],
    boundaryWarning: '仅适用于投研回测与批量风控，毫秒级在线撮合下单仍须由内存 C++/Rust 引擎承担；混用 x86（AMD）与 ARM 节点时需做复杂窗口函数交叉一致性回归测试。',
  },
  {
    id: 'lakehouse',
    index: '02',
    industry: '互联网与电商数据平台',
    title: '轻量级湖仓查询层与上游清洗缓冲层',
    painPoint:
      '企业历史数据沉淀于 S3/OSS 上的 Parquet 与 Iceberg 表，但中小规模部门看板或高频日志预清洗若直接全部涌入常驻云数仓（Snowflake/Trino），大量算力费用会消耗在空转或原始脏数据展平上。',
    architecturePattern: 'Serverless 容器按需拉起 DuckDB + Parquet / Iceberg / DuckLake',
    deploymentTopology: '上游预处理采用无状态 Serverless Worker 清洗展平后入中心数仓；部门级报表通过弹性只读 Worker 直扫对象存储开放格式。',
    sqlPattern: `SELECT
  category_l1,
  count(DISTINCT session_id) AS uv,
  sum(pay_amount) FILTER (WHERE is_paid) AS gmv
FROM iceberg_scan('s3://cdp-lake/events_iceberg')
WHERE dt BETWEEN '2026-11-01' AND '2026-11-25'
GROUP BY ALL
ORDER BY gmv DESC;`,
    outcomes: [
      { metric: '按需弹性无空转', detail: '无状态容器随调度拉起、任务结束即销毁，适合脉冲型上游清洗与中低并发分析' },
      { metric: '基于开放文件格式', detail: '数据以标准 Parquet/Iceberg 保留在自有对象存储，降低迁移与平台锁定风险' },
      { metric: '旁路慢 SQL 分流', detail: '在 RDS/PG 旁路分析副本场景中可承接重聚合查询，减少对主库缓冲池的干扰' },
    ],
    verifiedCases: [
      {
        company: 'Okta（安全日志 Serverless 预处理架构）',
        evidenceTier: 'C · 二手技术文章转述',
        sourceUrl: 'https://duckdb.org/library/processing-trillions-of-records-at-okta-with-mini-serverless-databases/',
        sourceLabel: 'DuckDB Library / Security Data Works 案例整理',
        verifiedAt: '2026-11-27',
        detail: '公开演讲与文章整理其利用 AWS Lambda 内嵌 DuckDB 进行上游安全日志规范化与元数据清洗，据述日均约百万级 Lambda 调用、峰值 250GB/分钟（精确总账单降幅未附独立审计）。',
      },
      {
        company: '阿里云 RDS DuckDB（AliSQL-DuckDB 官方 Wiki）',
        evidenceTier: 'A · 官方文档/代码可核实',
        sourceUrl: 'https://github.com/alibaba/AliSQL/blob/master/wiki/duckdb/duckdb.md',
        sourceLabel: 'GitHub: alibaba/AliSQL DuckDB Wiki',
        verifiedAt: '2026-11-27',
        detail: 'AliSQL 官方仓库（内嵌 DuckDB v1.5.2-dev736）核实通过 ENGINE = DuckDB、Row Binlog 同步及 duckdb_dml_in_batch / duckdb_sql_normalization（默认 OFF）参数实现只读副本行转列（官方明确提示行为与 InnoDB 非 100% 一致）。',
      },
    ],
    boundaryWarning: '面向千人级高并发外部客户报表（>100–200 QPS）时，应由 ClickHouse 或 Doris 承接服务化高并发点查。',
  },
  {
    id: 'embedded-bi',
    index: '03',
    industry: '企业级 SaaS 与前端分析工具',
    title: '端侧浏览器 DuckDB-Wasm 零后端扫描分析',
    painPoint:
      'B2B SaaS 产品希望为用户提供灵活的多维下钻、自定义透视与本地 CSV/Parquet 即席筛选。若每次交互拖拽都请求中心服务器计算，多租户算力费用与敏感数据出域合规审查成本高企。',
    architecturePattern: '浏览器 WebAssembly 沙箱内嵌 DuckDB-Wasm + 鉴权预签名分片',
    deploymentTopology: '服务端仅返回经过租户权限裁剪的预签名 Parquet URL，浏览器利用 WebWorker 运行 DuckDB-Wasm，将筛选与聚合卸载至终端浏览器计算。',
    sqlPattern: `-- 运行于浏览器 WebWorker 沙箱内，通过 HTTP Range 按需拉取列块
SELECT
  dept_name,
  strftime(created_at, '%Y-%m') AS month,
  round(sum(spend_usd)::DECIMAL(18, 2), 2) AS total_spend
FROM read_parquet('https://cdn.saas.internal/tenant_882/ledger_2026.parquet')
WHERE cost_center = 'R&D'
GROUP BY 1, 2;`,
    outcomes: [
      { metric: '卸载终端交互算力', detail: '客户交互式拖拽筛选可在本地浏览器完成，减少后端重查询请求（具体卸载比例因产品形态而异）' },
      { metric: '本地数据不出端', detail: '支持用户直接在浏览器沙箱加载本地 CSV/Parquet 文件，原始明细无需上传服务端' },
      { metric: '轻量化按需加载', detail: '数 MB 级 Wasm 模块配合 HTTP Range 与 OPFS 本地缓存实现端侧近实时分析' },
    ],
    verifiedCases: [
      {
        company: 'Evidence.dev 开源 BI-as-Code 生态',
        evidenceTier: 'D · 生态能力示范模式',
        sourceUrl: 'https://evidence.dev/',
        sourceLabel: 'Evidence.dev 官方网站',
        verifiedAt: '2026-11-27',
        detail: '展示了将预聚合 Parquet 分片下发至客户端浏览器，利用 DuckDB-Wasm 与 HTTP Range 实现无后端查询数据库的交互式文档与 BI-as-Code 工作流。',
      },
    ],
    boundaryWarning: '受限于浏览器单标签页 WASM 内存上限（通常 2GB–4GB），端侧单次扫描工作集建议控制在数百 MB 压缩 Parquet 以内。',
  },
  {
    id: 'elt-pipeline',
    index: '04',
    industry: '制造业与物联网数据工程',
    title: '单机批处理 ELT 清洗管道替代部分轻量分布式作业',
    painPoint:
      '企业数据团队的日常调度任务中，大量单次清洗作业仅处理数 GB 至数百 GB 数据，却长期占用常驻 Spark EMR 集群，Executor 冷启动与运维开销占比过高。',
    architecturePattern: 'dbt-duckdb / Dagster 单容器任务 + Parquet / Iceberg 直写',
    deploymentTopology: '将单机硬件可消化的批处理 ETL 作业迁至 Kubernetes 单 Pod（配本地 NVMe 溢写盘），利用 dbt-duckdb 编排 SQL 模型并写回压缩后的 Parquet/Iceberg 分区。',
    sqlPattern: `COPY (
  SELECT
    device_id,
    -- 显式 ::TIMESTAMP 转换，防止无时区 ISO-8601 字符串被 read_json_auto 推断为 VARCHAR
    date_trunc('hour', reading_ts::TIMESTAMP) AS hour_ts,
    quantile_cont(temperature, 0.95) AS temp_p95,
    max(vibration_rms) AS max_vibration
  FROM read_json_auto('s3://iot-raw/2026/11/25/*.json.gz')
  GROUP BY 1, 2
) TO 's3://iot-silver/hourly_metrics/dt=2026-11-25/data.parquet'
(FORMAT PARQUET, COMPRESSION ZSTD);`,
    outcomes: [
      { metric: '消除 JVM 冷启动', detail: '无需等待集群资源申请与 Executor 初始化，适合中等体量高频批处理任务' },
      { metric: '按任务销毁降本', detail: '无状态单容器按秒计费跑批（实际降幅需对比现有常驻集群利用率实测）' },
      { metric: '本地可复现调试', detail: '工程师可在开发机本地运行完全一致的 SQL 管道单测与数据回归验证' },
    ],
    verifiedCases: [
      {
        company: '广联达（ECS 团队 IoT 数据湖实践）',
        evidenceTier: 'B · 厂商/会议自报（非独立审计）',
        sourceUrl: 'https://dtcc.it168.com/',
        sourceLabel: 'DTCC 中国数据库技术大会官网议程',
        verifiedAt: '2026-11-27',
        detail: 'DTCC 公开议程分享提及在 IoT 场景采用 DuckDB + Apache Iceberg 替代传统时序库，据述实现云成本下降约 50%（未附完整对照硬件细则与独立审计）。',
      },
    ],
    boundaryWarning: '对于数 TB 以上需全量跨节点 Shuffle 或超宽表复杂图计算，仍应保留分布式 Spark / Trino 作业路由能力。',
  },
  {
    id: 'ai-feature',
    index: '05',
    industry: '人工智能与大模型数据工程',
    title: '多模态语料预处理与结构化/向量混合检索',
    painPoint:
      'LLM 预训练与 RAG 应用构建过程中，需要对文档切片同时执行元数据属性过滤与 Embedding 向量相似度检索，单独维护多套同步数据库会放大架构复杂度。',
    architecturePattern: 'DuckDB VSS（HNSW 向量索引）+ FTS 全文检索 + Arrow 训练流',
    deploymentTopology: '在同一进程内统一声明 `FLOAT[1024]` 向量列与 `vss` 扩展 HNSW 索引，执行“SQL 属性条件过滤 + 向量余弦距离”混合筛选，再经 Arrow 送入训练框架。',
    sqlPattern: `INSTALL vss; LOAD vss;
-- 注意：建表向量维度 FLOAT[1024] 与查询参数维度 FLOAT[1024] 必须严格一致
CREATE TABLE IF NOT EXISTS knowledge_chunks (
  doc_id VARCHAR,
  domain_tag VARCHAR,
  updated_year INT,
  chunk_text VARCHAR,
  embedding FLOAT[1024]
);
CREATE INDEX IF NOT EXISTS idx_doc_vec ON knowledge_chunks USING HNSW (embedding) WITH (metric = 'cosine');

-- 提示：原生 vss HNSW 对带高选择性 WHERE 的查询会执行后过滤（可能返回不足 LIMIT 行数），建议按域分表或用 EXPLAIN 检查 HNSW_INDEX_SCAN
PREPARE search_compliance AS
SELECT doc_id, chunk_text, array_cosine_distance(embedding, $1::FLOAT[1024]) AS dist
FROM knowledge_chunks
WHERE domain_tag = 'compliance' AND updated_year >= 2025
ORDER BY dist ASC
LIMIT 20;
-- EXECUTE search_compliance([0.012, -0.044, ...]::FLOAT[1024]);`,
    outcomes: [
      { metric: '简化中等规模技术栈', detail: '适合单机/会话级工作集将 SQL 过滤、BM25 与向量检索收敛在同一库内' },
      { metric: 'Zero-Copy 训练流', detail: '清洗去重后的语料可直接以 Arrow Table 格式交还 PyTorch / Ray 处理' },
      { metric: '强维度类型校验', detail: '定长 FLOAT[N] 向量列在编译绑定阶段强制校验维度一致性，避免隐式截断误差' },
    ],
    verifiedCases: [
      {
        company: 'DuckDB VSS 核心扩展官方模式（HNSW + SQL Pre-Filter 边界）',
        evidenceTier: 'D · 生态能力示范模式',
        sourceUrl: 'https://duckdb.org/docs/stable/core_extensions/vss',
        sourceLabel: 'DuckDB 官方 VSS 扩展文档',
        verifiedAt: '2026-11-27',
        detail: '官方文档演示基于 FLOAT[N] 与 HNSW 的余弦相似度检索路径，并提示当前仍属实验性磁盘持久化与后过滤模式，具体 QPS 须实测评估。',
      },
    ],
    boundaryWarning: '超大规模、低延迟高 QPS 的在线多租户向量召回服务仍需专用分布式向量数据库（如 Milvus/Qdrant）承载；vss 持久化仍在演进中，且原生 HNSW 对高选择性 WHERE 过滤采用后过滤（可能返回不足 LIMIT 条数或退化全表扫描），启用前须通过 EXPLAIN 验证或按过滤维度分表。',
  },
];

export const READINESS_CRITERIA: ReadinessCriterion[] = [
  {
    id: 'size_under_5tb',
    label: '单次分析工作集在 1GB – 5TB 之间（分区剪枝后）',
    description: '单次查询实际扫描的有效列数据在单机或弹性容器可控范围内，无需跨数十台机器做 PB 级全量 Shuffle。',
    weight: 30,
    category: 'scale',
  },
  {
    id: 'olap_batch',
    label: '以复杂聚合、Join、窗口分析或批量 ELT 为主',
    description: '核心诉求是高吞吐扫描、多维下钻或 Parquet 转换，而非每秒数万次单行主键更新（OLTP）。',
    weight: 30,
    category: 'workload',
  },
  {
    id: 'moderate_concurrency',
    label: '并发查询 QPS 适中（内部团队 / 嵌入式隔离会话）',
    description: '并发用户为内部数据分析师、自动化调度作业，或通过客户端 WASM/单租户隔离，非千级并发公网大屏。',
    weight: 20,
    category: 'concurrency',
  },
  {
    id: 'open_formats',
    label: '数据已沉淀或计划沉淀至 Parquet / Iceberg / Delta',
    description: '希望直接读取对象存储开放格式，避免将全部冷热数据重复导入专有封闭存储引擎。',
    weight: 20,
    category: 'ops',
  },
  {
    id: 'high_point_writes',
    label: '存在高频并发随机单行写入（> 500 TPS）',
    description: '核心业务需要多客户端同时高频 INSERT/UPDATE 单条记录并要求极低行级锁延迟。',
    weight: -45,
    category: 'workload',
  },
  {
    id: 'massive_shared_qps',
    label: '面向外部 C 端或千人级高并发实时报表（> 200 QPS）',
    description: '大量外部用户同时发起固定口径高并发短查询，需要独立服务化连接池与精细多租户资源隔离。',
    weight: -35,
    category: 'concurrency',
  },
];

export const FOOTNOTES: FootnoteItem[] = [
  {
    id: '1',
    sourceType: '学术论文与 Vector 源码规范（已核实）',
    text: 'Raasveldt, M., & Mühleisen, H. (2019). "DuckDB: an Embeddable Analytical Database." SIGMOD 2019；自适应严格无损浮点压缩 ALP (SIGMOD 2024) 与 FSST (VLDB 2020)；STANDARD_VECTOR_SIZE = 2,048 见 DuckDB Vector Internals 官方文档。',
    url: 'https://duckdb.org/docs/stable/internals/vector',
    urlLabel: 'DuckDB Vector Internals（2,048 向量规范）',
  },
  {
    id: '2',
    sourceType: '官方版本、限制与内存管理文档（已核实）',
    text: 'DuckDB 官方 Limits 与发布日历：明确单库文件无实际容量上限（官方记录 15 TB+ 案例）、String/BLOB 上限 4 GB、Array 上限 100,000、memory_limit 默认 80% RAM、max_temp_directory_size 默认 90% 可用磁盘、checkpoint_threshold 默认 16.0 MiB；v1.4 LTS 已于 2026-11-17 EOL；Out-of-Core 在临时盘满或不可溢写算子膨胀时仍可能 OOM。',
    url: 'https://duckdb.org/docs/stable/operations_manual/limits',
    urlLabel: 'DuckDB 官方 Limits 与系统上限文档',
  },
  {
    id: '3',
    sourceType: '示意性基准模型声明（非独立实测日志）',
    text: '第 3 章工作负载图表与 TCO 测算器为“示意性架构趋势模拟（Illustrative Model）”，其中单机 DuckDB (16 vCPU) 与 4 节点 Spark 集群非等价算力对比，成本模型未涵盖企业全量迁移人力；采购决策前须用自有脱敏数据集做 PoC 实测。',
  },
  {
    id: '4',
    sourceType: '开源仓库与工程案例来源（按 Tier A–D 证据分级标注）',
    text: 'Tier A：Arcesium SwiftLake（2025-08-13 最近推送）、AliSQL-DuckDB（Wiki 确认基于 v1.5.2-dev736）、PolarDB PG（USING duckdb 官方文档）与 pg_duckdb；Tier B：FinQore / ATM.com（MotherDuck 自报）、广联达（DTCC 议程）；Tier C：Okta（DuckDB Library 分享整理）；Tier D：Evidence.dev / DuckDB VSS 文档。',
    url: 'https://github.com/alibaba/AliSQL/blob/master/wiki/duckdb/duckdb.md',
    urlLabel: 'AliSQL DuckDB 官方 Wiki',
  },
  {
    id: '5',
    sourceType: '并发与单写者模型（已核实）',
    text: 'DuckDB 采用 Single-Writer Multiple-Readers 进程内锁模型；跨容器直接访问同一本地 .duckdb 文件须遵守单写多读规则，大规模并发写入需通过对象存储分区 Parquet、上层写入队列或 DuckLake / MotherDuck 协调。',
    url: 'https://duckdb.org/docs/stable/connect/concurrency',
    urlLabel: 'DuckDB 官方并发模型文档',
  },
  {
    id: '6',
    sourceType: '开源协议、基金会治理与社区指标（已核实）',
    text: 'DuckDB 核心代码与 Duck Stack（DuckLake / Quack）采用 MIT License，知识产权及商标归属荷兰非营利基金会 Stichting DuckDB Foundation（独立于 AWS 旗下商业实体 DuckLabs，原 DuckDB Labs）；GitHub API 2026-11-27 核实 duckdb/duckdb Stars 43,419、登录贡献者 339+（含匿名提交总计 1,012+），PyPI 月下载量达千万至八千万量级。',
    url: 'https://duckdb.foundation',
    urlLabel: 'Stichting DuckDB Foundation 官网',
  },
];

export interface ScenarioRecommendation {
  index: string;
  title: string;
  targetScale: string;
  stackRecipe: string;
  expectedRoi: string;
}

export interface DeploymentComparisonRow {
  dimension: string;
  inProcess: string;
  centralized: string;
}

export const GOLDEN_FIT_RULES = [
  {
    metric: '100MB – 5TB',
    title: '单次有效工作集规模',
    detail: '即使数据湖总量较大，只要经分区与列裁剪后单次扫表在单机硬件及本地溢写磁盘可承载范围内即可高效处理。',
  },
  {
    metric: 'Batch Append',
    title: '批量追加优于随机单行改',
    detail: '适合批量追加、分区覆盖、Parquet 直读或 Binlog 异步汇总，规避高频小事务单行随机更新。',
  },
  {
    metric: '中低并发 / 隔离会话',
    title: '内部团队或端侧隔离并发',
    detail: '适合数分探索、定时跑批或每租户/浏览器隔离执行，而非面向公网千人级高并发大屏。',
  },
];

export const RECOMMENDED_SCENARIO_GUIDES: ScenarioRecommendation[] = [
  {
    index: '01',
    title: '替代中小规模 Spark / EMR 批处理 ETL',
    targetScale: '数 GB – 数百 GB / 次调度作业',
    stackRecipe: 'dbt-duckdb + K8s Spot 单容器（配本地 NVMe 溢写盘）写回 ZSTD Parquet',
    expectedRoi: '消除 JVM 冷启动与集群常驻空转，具体提速与降本幅度需经 PoC 实测校准',
  },
  {
    index: '02',
    title: '重型云数仓上游预清洗与降本缓冲层',
    targetScale: '高频原始日志 / JSON 展平去重',
    stackRecipe: '无状态 Serverless DuckDB Worker 直扫 S3/OSS 原始日志，清洗后写入中心数仓',
    expectedRoi: '参考 Okta 二手工程分享模式，减少直接涌入昂贵云数仓的原始计算量',
  },
  {
    index: '03',
    title: '存量 RDS 业务库旁路 HTAP 报表分流',
    targetScale: '百 GB – 数 TB MySQL / PG 业务表',
    stackRecipe: '阿里云 RDS DuckDB 分析只读实例（Binlog 行转列）或 pg_duckdb 扩展',
    expectedRoi: '减少外部同步管道运维，复杂聚合分流至列存只读节点（需做方言兼容测试）',
  },
  {
    index: '04',
    title: '量化投研、风控回溯与 AI 特征工程',
    targetScale: '数十 GB – 数 TB Tick / 流水特征',
    stackRecipe: 'Python + DuckDB + Parquet + 原生 ASOF JOIN（含 TTL 校验），经 Arrow 喂入模型',
    expectedRoi: '缓解 Pandas 内存溢出瓶颈，保证 Point-in-Time 时间点一致性不穿越',
  },
  {
    index: '05',
    title: 'SaaS 端侧嵌入式 BI 与数据不出域审计',
    targetScale: '< 500MB 压缩 Parquet 分片 / 终端',
    stackRecipe: '浏览器 DuckDB-Wasm + 服务端预签名 URL + HTTP Range 按需拉取列块',
    expectedRoi: '将交互筛选卸载至终端浏览器，满足敏感文件不出本地的安全合规诉求',
  },
  {
    index: '06',
    title: 'AI Agent（Text-to-SQL）与混合检索中枢',
    targetScale: '会话级业务子集 / 中等向量切片',
    stackRecipe: '隔离会话临时库挂载数据集 + vss（HNSW）+ fts（BM25）+ 标准 SQL 过滤',
    expectedRoi: '一库统一结构化筛选与语义重排（注意生产版需核验 vss 持久化限制）',
  },
];

export const ANTI_PATTERN_REDLINES = [
  {
    scenario: '高并发 OLTP 核心交易主库',
    reason: '缺乏细粒度行锁，高频随机单行 INSERT/UPDATE 写入放大严重',
    alternative: 'PostgreSQL / MySQL / OceanBase / GaussDB',
  },
  {
    scenario: '千人级高并发对外公共大屏（> 200 QPS）',
    reason: '进程内引擎缺少分布式多副本负载均衡与服务化连接池隔离',
    alternative: 'ClickHouse / Apache Doris / StarRocks',
  },
  {
    scenario: '10TB+ 无分区裁剪的全量跨表大 Shuffle',
    reason: '单机内存、本地 NVMe 溢写空间及网卡吞吐触达物理上限',
    alternative: 'Apache Spark / Trino / Snowflake / Databricks',
  },
  {
    scenario: '多容器/多进程同时写入同一个 .duckdb 文件',
    reason: 'Single-Writer 文件锁模型会直接触发 Catalog/File is locked 冲突',
    alternative: '写对象存储分区 Parquet，或采用单写队列 / DuckLake / MotherDuck',
  },
];

export const DEPLOYMENT_MODE_COMPARISON: DeploymentComparisonRow[] = [
  {
    dimension: '典型代表形态',
    inProcess: 'Arcesium SwiftLake、Okta Serverless、dbt-duckdb、量化 K8s Pod',
    centralized: '阿里云 RDS DuckDB（含 AliSQL MySQL 与 PolarDB PG USING duckdb，专有云需核验 DBStack）、pg_duckdb、MotherDuck',
  },
  {
    dimension: '数据源所在位置',
    inProcess: '对象存储优先（S3 / OSS / OBS 上的 Parquet / Iceberg）',
    centralized: '存量关系型数据库优先（MySQL InnoDB / PostgreSQL 主库）',
  },
  {
    dimension: '算力弹性与成本',
    inProcess: '无状态按需拉起，任务结束销毁，Spot 容器减少空转开销',
    centralized: '7×24 常驻服务实例，保留热内存缓存与统一连接池',
  },
  {
    dimension: '扩展与并发治理',
    inProcess: '横向扩 Pod（按分区/组合并发），各写各分区天然无锁冲突',
    centralized: '垂直升配或挂只读副本；中心服务端统一协调写入与 Binlog 回放',
  },
  {
    dimension: 'BI 与生态兼容性',
    inProcess: '嵌入 Python/Java/Go 进程零拷贝交互，原生远程服务端通过 v1.5.3 quack（HTTP）或 v2.0 CONNECT 接入',
    centralized: '托管形态分别兼容 MySQL 协议（AliSQL-DuckDB）或 PostgreSQL 协议（PolarDB PG / pg_duckdb），区别于原生引擎协议；复杂方言、隐式类型转换与事务语义并非完全一致（AliSQL 官方明确提示需经兼容性验证）',
  },
];

export const PRODUCTION_CONFIG_CHECKLIST = [
  {
    param: 'memory_limit',
    rule: '设为容器/宿主机物理内存的 70%–75%，给 OS 与宿主运行时留足余量（超限且无法溢写时仍可能触发 OOM）。',
  },
  {
    param: 'temp_directory',
    rule: '务必挂载高速本地 NVMe SSD 并监控可用容量，避免大表 Hash Join / Sort 溢写占满磁盘。',
  },
  {
    param: 'Parquet 布局',
    rule: '合并碎文件至合理大小（如 100MB–1GB），Row Group 设为 122,880 行并开启 ZSTD 压缩。',
  },
  {
    param: '加密与跨架构校验',
    rule: 'v1.4/1.5.5+ 建议对本地敏感库启用 ENCRYPTION_KEY (AES-256-GCM)；混用 x86 与 ARM 时执行金融口径回归比对。',
  },
];

export interface EnterpriseDbConnectivityRow {
  database: string;
  protocolAndConnector: string;
  keyCaveats: string;
  recommendedPattern: string;
}

export const ENTERPRISE_DB_CONNECTIVITY_MATRIX: EnterpriseDbConnectivityRow[] = [
  {
    database: '华为 GaussDB 企业版（含 openGauss 生态）',
    protocolAndConnector: '衍生 PG 协议；社区适配 duckdb-opengauss-scanner（TYPE opengauss）、ODBC 扩展或 OBS 外表归档',
    keyCaveats: '官方 postgres 扩展内置标准 libpq，面对企业版默认的 SHA-256 / 国密 SM3 认证常握手失败；分布式版必须连 CN 节点',
    recommendedPattern: '中小维表用适配驱动或厂商 ODBC 桥接；重型历史分析由 GaussDB 导出至华为云 OBS Parquet 后由 DuckDB 直读',
  },
  {
    database: '阿里云 RDS DuckDB / PolarDB（含 AliSQL MySQL 与 PG 版，需核验 DBStack 专有云）',
    protocolAndConnector: 'MySQL 版为 AliSQL-DuckDB（基于 v1.5.2-dev736 快照，TYPE MYSQL）；PG 版官方文档核实支持 USING duckdb（polar_csi / wal_level = logical）及开源 duckdb-paimon',
    keyCaveats: '「2,000 字段宽表上限」「冷存降本至 30%」「DIMV」与「RoaringBitmap 圈人」属待核验方案交流口径；AliSQL 官方提示行为与 InnoDB 非 100% 一致（duckdb_sql_normalization 默认 OFF）',
    recommendedPattern: '公有云依官方文档选用 PolarDB PG USING duckdb 或 AliSQL-DuckDB 只读实例（详见附 03）；专有云 DBStack 须查验版本插件清单与 OSS 底座并隔离 RO 节点',
  },
  {
    database: '腾讯云 TDSQL（TDSQL-C 与分布式分片版）',
    protocolAndConnector: '兼容 MySQL / PostgreSQL 双协议；通过 DuckDB mysql 或 postgres 扩展（READ_ONLY）连接',
    keyCaveats: '分布式版必须连接统一 Proxy 接入点（连单物理 Shard 会漏数）；跨全分片扫表与元数据探测易放大 Proxy 压力，警惕 DECIMAL(41,0) 溢出',
    recommendedPattern: '轻量点查连 TDSQL 只读 Proxy 并显式 CAST 金额；海量分析通过 Binlog/CDC 同步至 COS Parquet 湖仓解耦',
  },
  {
    database: '其他商业/信创库与通用传输层（ADBC / ODBC）',
    protocolAndConnector: '达梦/Oracle/SQL Server 等通用方案：DuckDB odbc 扩展（unixODBC）或 Python 驱动转 Apache Arrow；现代仓库用 ADBC',
    keyCaveats: 'ODBC 属行式传输协议，大表抽取存在显著行列反序列化开销；ADBC（adbc_scanner）可实现 Arrow 零拷贝但需目标库提供驱动',
    recommendedPattern: '优先选用原生驱动/ADBC 或 CDC 落盘 Parquet；将 ODBC 定位为存量商业库小规模抽数兜底通道',
  },
];

export interface RuntimeSpecRow {
  dimension: string;
  specAndDefault: string;
  performanceAndBoundary: string;
  sourceLabel: string;
  sourceUrl: string;
}

export const RUNTIME_SPEC_PARAMETERS: RuntimeSpecRow[] = [
  {
    dimension: '元数据规模（Catalog 与表对象）',
    specAndDefault: '表/视图/列数无硬编码上限；打开旧版数据库文件或加载庞大外部目录时 Catalog 元数据驻留内存（v2.0 新存储格式已引入惰性元数据加载）',
    performanceAndBoundary:
      '单库堆砌数十万张独立小表或数万列超宽表会在打开库或查询优化编译阶段显著推高 Catalog 内存开销（Iceberg/外部目录亦有 lazy vs eager 表解析差异）。海量多表建议改用 Parquet 分区目录或 DuckLake（目录托管于 PostgreSQL/SQLite）',
    sourceLabel: 'DuckDB 2.0 Storage & DuckLake 文档',
    sourceUrl: 'https://duckdb.org/docs/2.0/whats_new_in_the_docs',
  },
  {
    dimension: '存储容量与单对象上限',
    specAndDefault: '单 .duckdb 文件无实际容量上限（官方记录已有 15 TB+ 生产库）；String 与 BLOB 上限均为 4 GB；Array 上限 100,000',
    performanceAndBoundary:
      '支持 Out-of-Core 磁盘溢写突破内存；但多 TB 单库打开连接需数秒加载 Catalog，且 Checkpoint 耗时明显拉长（若同步存对象存储还受 S3 单文件 5 TB 上限约束），建议按业务域分库或下沉 Parquet',
    sourceLabel: 'DuckDB Official Limits 文档',
    sourceUrl: 'https://duckdb.org/docs/stable/operations_manual/limits',
  },
  {
    dimension: '向量与物理块调度粒度',
    specAndDefault: '执行向量 Vector Size = 2,048 行；Row Group 默认 122,880 行（= 60 个 Vector）；单向量内存分配上限 128 GB',
    performanceAndBoundary:
      '并行表扫描以 Row Group 为调度单位，要打满 k 个 CPU 核心通常需至少 k × 122,880 行；过小文件（< 1 万行）难以吃满多核并行与列压缩收益，可通过 ROW_GROUP_SIZE 或合并写入优化',
    sourceLabel: 'DuckDB Vector & Storage Internals',
    sourceUrl: 'https://duckdb.org/docs/stable/internals/vector',
  },
  {
    dimension: '写入吞吐与 WAL / Checkpoint',
    specAndDefault: 'OS 文件锁限制单进程写 + 多进程只读（READ_ONLY）；checkpoint_threshold（WAL 自动落盘阈值）默认 16.0 MiB',
    performanceAndBoundary:
      'COPY / INSERT ... SELECT / Appender 批量追加可跑满顺序磁盘与列压缩带宽；而逐行单笔事务写入每次触发 WAL fsync 并频繁跨过 16 MiB 触发阻塞式 Checkpoint，吞吐急剧跌落（>500 TPS 随机写红线）。大批量灌库建议调高 SET checkpoint_threshold = \'1GB\'',
    sourceLabel: 'DuckDB Configuration 文档',
    sourceUrl: 'https://duckdb.org/docs/stable/configuration/overview',
  },
  {
    dimension: '读取扫描性能与溢写机制',
    specAndDefault: 'SIMD 向量化 + Zone Map 裁剪；memory_limit 默认 80% RAM、max_temp_directory_size 默认 90% 可用磁盘',
    performanceAndBoundary:
      '实际读写 MB/s 取决于本地 NVMe IOPS、ZSTD / ALP / FSST 解压吞吐及 S3/OSS HTTP Range 网络延迟（无恒定标称吞吐值）；容器生产建议将 memory_limit 下调至物理内存 70%–75%，并配置高速本地 NVMe temp_directory',
    sourceLabel: 'DuckDB Limits & Tuning 文档',
    sourceUrl: 'https://duckdb.org/docs/stable/guides/performance/how_to_tune_workloads',
  },
  {
    dimension: '多会话并发与锁竞争边界',
    specAndDefault: '单写进程内部支持多线程 MVCC 乐观并发；多进程直接访问同一本地 .duckdb 文件须以 READ_ONLY 模式共享（不含 Quack 服务端/DuckLake 外置目录）',
    performanceAndBoundary:
      '高并发共享仪表盘（>200 QPS）或多人同时直写单文件会触及文件锁与 CPU 竞争瓶颈，应改用只读 Parquet 分发、Quack/DuckLake 协调层、阿里云 RDS DuckDB 托管节点或交由 ClickHouse / Doris 承接',
    sourceLabel: 'DuckDB Concurrency 文档',
    sourceUrl: 'https://duckdb.org/docs/stable/connect/concurrency',
  },
];

export interface ComparisonMatrixRow {
  dimension: string;
  duckdb: string;
  oltp: string;
  olapService: string;
  distributed: string;
}

export const MATRIX_ROWS: ComparisonMatrixRow[] = [
  {
    dimension: '部署与运行形态',
    duckdb: '进程内嵌入库（C++ / Python / Wasm），零常驻服务',
    oltp: '独立服务端守护进程（主从复制）',
    olapService: '分布式或单节点常驻服务集群',
    distributed: 'JVM 集群（Driver + 多节点 Executor）',
  },
  {
    dimension: '写入与并发模型',
    duckdb: '单写多读（同进程多线程），适合批量追加与加载',
    oltp: '高并发细粒度行锁 / MVCC 随机单行事务',
    olapService: '高吞吐微批流式写入 + 高并发只读查询',
    distributed: '批量分区覆盖写 / Iceberg ACID 提交',
  },
  {
    dimension: '最佳数据工作集',
    duckdb: '100 MB – 5 TB（单次扫描受限于单机或对象存储剪枝）',
    oltp: '1 GB – 2 TB（高并发在线交易状态表）',
    olapService: '1 TB – 100 TB（高 QPS 实时报表与日志检索）',
    distributed: '5 TB – 数十 PB（跨全量宽表复杂 Shuffle）',
  },
  {
    dimension: '外部生态直连',
    duckdb: '极强：Arrow 零拷贝、S3 Parquet/Iceberg、Postgres 挂载',
    oltp: '有限：需通过 FDW 包装器，反序列化开销高',
    olapService: '强：支持外部表，但极致性能仍依赖导入本地存储',
    distributed: '强：Hadoop/Spark 生态全覆盖，但冷启动调度慢',
  },
  {
    dimension: '企业定位建议',
    duckdb: '敏捷分析底座、轻量化 ELT、投研计算、端侧 BI',
    oltp: '核心交易账本、用户账户与强一致性状态存储',
    olapService: '千人级高并发实时业务看板、外部客户报表门户',
    distributed: '超大规模全网数据湖清洗与复杂图/ML 分布式训练',
  },
];
