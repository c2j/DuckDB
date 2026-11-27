export interface KpiMetric {
  id: string;
  value: string;
  label: string;
  context: string;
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

export interface EnterpriseCaseItem {
  company: string;
  evidenceTier: string;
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
    context: 'SIGMOD 2019 论文确立的向量化执行粒度，提升 CPU L1/L2 缓存亲和性与 SIMD 吞吐密度',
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
      '现代企业数据往往散落在对象存储与在线业务库中。DuckDB 1.5.5 不仅完整支持 v1.5.3 成熟的 Iceberg MERGE/分区删改、DuckLake 1.0 轻量湖仓与 Lance 格式，还内置了 v1.5.3 引入的 quack 核心扩展（HTTP Client-Server 服务端协议，后续在 v2.0 演进为正式 CONNECT 能力）。',
    mechanics: [
      {
        heading: 'HTTP Range 投影与 Iceberg 写删改演进',
        detail:
          '读取远程 Parquet 时通过 HTTP Range 仅拉取 Footer 与目标 Row Group；Iceberg 写入起步于 v1.4，并在 v1.5.3 正式补齐 MERGE INTO 与分区更新/删除。',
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
    sqlPattern: `-- 相对盘口中间价计算标准 bps 滑点（ASOF 匹配成交前最近一次报价）
SELECT
  o.order_id, o.symbol, o.exec_price,
  q.bid_price, q.ask_price,
  (
    (o.exec_price - (q.bid_price + q.ask_price) / 2.0)
    / nullif((q.bid_price + q.ask_price) / 2.0, 0)
  ) * 10000 AS mid_slippage_bps
FROM read_parquet('s3://quant-tick/orders/2026-11-*.parquet') o
ASOF JOIN read_parquet('s3://quant-tick/quotes/2026-11-*.parquet') q
  ON o.symbol = q.symbol AND o.exec_ts >= q.quote_ts;`,
    outcomes: [
      { metric: '消除集群排队税', detail: '投研 Notebook 或 Java 微服务进程内直接执行，免去重型集群冷启动等待' },
      { metric: 'Out-of-Core 溢写缓冲', detail: '支持将超内存 Sort/Hash 溢写至本地 NVMe（临时盘满或不可溢写算子超限仍会 OOM）' },
      { metric: 'Arrow 零拷贝直通', detail: '特征结果直接以 Arrow RecordBatch 指针传入模型，避免 CSV 导出序列化开销' },
    ],
    verifiedCases: [
      {
        company: 'Arcesium（SwiftLake 开源桥接工程）',
        evidenceTier: '官方开源工程文档（未附独立量化审计）',
        detail: '在 Java 服务内嵌 DuckDB + Apache Iceberg，开源 SwiftLake 库协调单节点 Iceberg 快照读、Hidden Partitioning 与 SCD1/SCD2 增量合并（通过短生命周期容器并发处理切片）。',
      },
      {
        company: 'FinQore & ATM.com（MotherDuck 公开案例）',
        evidenceTier: '厂商公开案例自报（非独立审计）',
        detail: 'MotherDuck 案例自报：FinQore 财务管线从 Postgres 迁移后由 8 小时缩短至 8 分钟（60×）；ATM.com 从 SingleStore 迁出后分析基础设施支出降至原 35%–40%。',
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
        evidenceTier: '公开技术分享 / 二手工程文章',
        detail: '公开技术文章披露其利用 AWS Lambda 内嵌 DuckDB 进行上游数据预处理与元数据清洗，支撑日均约百万级 Lambda 调用与峰值约 250GB/分钟吞吐（精确总账单降幅未公开独立审计）。',
      },
      {
        company: '阿里云 RDS DuckDB（AliSQL 官方工程）',
        evidenceTier: '官方仓库核实 + 云生态参考架构',
        detail: 'AliSQL 官方开源仓库证实通过 ENGINE = DuckDB、Row Binlog 幂等重放与 Delete Bitmap 实现同进程/只读副本行转列（注：官方提示语法语义并非与 InnoDB 100% 一致）。',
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
        company: 'Evidence.dev / Observable 开源 BI 生态',
        evidenceTier: '生态能力与典型示范模式（非机构生产背书）',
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
        evidenceTier: '公开会议摘要自述（DTCC 议程摘要）',
        detail: 'DTCC 公开议程摘要显示其在 IoT 场景采用 DuckDB + Apache Iceberg 替代传统时序库，据述实现云成本下降约 50%（未附完整对照硬件细则与独立审计）。',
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

-- 提示：原生 vss HNSW 对带高选择性 WHERE 的查询可能执行后过滤导致返回不足 LIMIT 行数，建议用 EXPLAIN 检查 HNSW_INDEX_SCAN 或按 domain_tag 拆表/使用 hnsw_acorn
SELECT doc_id, chunk_text, array_cosine_distance(embedding, $query_vec::FLOAT[1024]) AS dist
FROM knowledge_chunks
WHERE domain_tag = 'compliance' AND updated_year >= 2025
ORDER BY dist ASC
LIMIT 20;`,
    outcomes: [
      { metric: '简化中等规模技术栈', detail: '适合单机/会话级工作集将 SQL 过滤、BM25 与向量检索收敛在同一库内' },
      { metric: 'Zero-Copy 训练流', detail: '清洗去重后的语料可直接以 Arrow Table 格式交还 PyTorch / Ray 处理' },
      { metric: '强维度类型校验', detail: '定长 FLOAT[N] 向量列在编译绑定阶段强制校验维度一致性，避免隐式截断误差' },
    ],
    verifiedCases: [
      {
        company: 'PostgreSQL / 云生态多态扩展探索（如 pg_duckdb / VSS）',
        evidenceTier: '生态能力与典型示范模式（详细生产实绩待核验）',
        detail: '展示了在关系型/嵌入式底座中集成 DuckDB vss（HNSW）扩展承载结构化与向量混合筛选的技术路径，具体生产 QPS 与延迟表现须结合索引规模实测。',
      },
    ],
    boundaryWarning: '超大规模、低延迟高 QPS 的在线多租户向量召回服务仍需专用分布式向量数据库（如 Milvus/Qdrant）承载；vss 磁盘持久化索引仍在演进中，且原生 HNSW 对高选择性 WHERE 过滤采用后过滤（可能返回不足 LIMIT 条数或退化全表扫描），启用前须通过 EXPLAIN 验证执行计划或评估分区/hnsw_acorn。',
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
    sourceType: '学术论文（已核实）',
    text: 'Raasveldt, M., & Mühleisen, H. (2019). "DuckDB: an Embeddable Analytical Database." SIGMOD 2019；自适应浮点压缩 ALP (SIGMOD 2024) 与字符串压缩 FSST (VLDB 2020)。',
    url: 'https://duckdb.org/why_duckdb',
    urlLabel: 'DuckDB 官方架构与学术论文索引',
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
    sourceType: '开源仓库与工程案例来源（按证据分级标注）',
    text: 'Arcesium SwiftLake（官方开源库）、AliSQL-DuckDB（阿里云官方仓库，含 ENGINE = DuckDB 与非完全一致兼容提示）、pg_duckdb（官方 bracket 字段语法）、FinQore / ATM.com（MotherDuck 自报案例）、Okta（二手技术文章）及广联达（DTCC 会议摘要）。',
    url: 'https://github.com/duckdb/pg_duckdb',
    urlLabel: 'pg_duckdb 官方 GitHub 仓库',
  },
  {
    id: '5',
    sourceType: '并发与单写者模型（已核实）',
    text: 'DuckDB 采用 Single-Writer Multiple-Readers 进程内锁模型；跨容器并发写入同一 .duckdb 文件会触发锁冲突，需通过对象存储分区 Parquet、上层写入队列或 DuckLake / MotherDuck 协调。',
    url: 'https://duckdb.org/docs/stable/connect/concurrency',
    urlLabel: 'DuckDB 官方并发模型文档',
  },
  {
    id: '6',
    sourceType: '开源协议、基金会治理与社区指标（已核实）',
    text: 'DuckDB 核心代码与 Duck Stack（DuckLake / Quack）采用 MIT License，知识产权及商标归属荷兰非营利基金会 Stichting DuckDB Foundation（独立于 AWS 旗下商业实体 DuckDB Labs）；截至 2026 下半年核心仓库 GitHub Stars 43,400+、贡献者 775+、PyPI 月下载量达 5,000 万–8,400 万+ 级别。',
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
    centralized: '阿里云 RDS DuckDB（含 AliSQL MySQL 与 PolarDB PG 版，支持 DBStack 专有云）、pg_duckdb、MotherDuck',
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
    inProcess: '嵌入 Python/Java/Go 进程零拷贝交互，对外暴露需自建网关',
    centralized: '兼容主流 MySQL / PG 协议接入，但复杂方言、隐式类型转换与事务语义并非完全一致（AliSQL 官方明确提示需经兼容性验证）',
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
    database: '阿里云 RDS DuckDB / PolarDB（含 AliSQL MySQL 与 PG 版，支持 DBStack 专有云）',
    protocolAndConnector: '属于阿里云 RDS DuckDB 统一托管体系：PG 版内置 DuckDB 列存（USING duckdb）、IMCI、增量物化视图与 RoaringBitmap，开源 duckdb-paimon；MySQL 版提供 AliSQL-DuckDB（TYPE MYSQL）',
    keyCaveats: '行存超宽表受 PG 物理列上限（约 1,600 列）制约而厂商方案提示 2,000 字段边界；冷存降本至约 30% 及 DBStack 专有云落地须核验发行版插件对齐与专有云 OSS 底座',
    recommendedPattern: '公有云按引擎选用 PolarDB PG 冷热列存/物化视图/OSS 归档或 AliSQL-DuckDB 只读实例（详见附 03）；专有云 DBStack 须确认 RO 节点隔离与版本后实施',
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
    specAndDefault: '表/视图/列数无硬编码上限；连接启动（CONNECT）时将 Catalog 元数据全量载入内存',
    performanceAndBoundary:
      '单库堆砌数十万张独立小表或超宽表（数万列）会在打开库或查询优化编译阶段引发高额 Catalog 内存暴涨甚至 OOM。海量多表建议改用 Parquet 分区目录或 DuckLake（目录托管于 PostgreSQL/SQLite）',
    sourceLabel: 'GitHub Catalog / DuckLake 文档',
    sourceUrl: 'https://duckdb.org/docs/stable/core_extensions/ducklake',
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
    specAndDefault: '执行向量 Vector Size = 2,048 行；Row Group 默认 122,880 行（= 60 个 Vector）；单向量内存上限 128 GB',
    performanceAndBoundary:
      '并行表扫描以 Row Group 为调度单位，要打满 k 个 CPU 核心通常需至少 k × 122,880 行；过小文件（< 1 万行）难以吃满多核并行与列压缩收益，可通过 ROW_GROUP_SIZE 或合并写入优化',
    sourceLabel: 'DuckDB Storage & Performance Guide',
    sourceUrl: 'https://duckdb.org/docs/stable/internals/storage',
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
    specAndDefault: '单写进程内部支持多线程 MVCC 乐观并发（追加不冲突，并发改写同目标行则冲突）；跨进程须以 READ_ONLY 模式共享',
    performanceAndBoundary:
      '高并发共享仪表盘（>200 QPS）或多人同时写单文件会触及文件锁与 CPU 竞争瓶颈，应改用只读 Parquet 分发、阿里云 RDS DuckDB 托管节点或交由 ClickHouse / Doris 承接',
    sourceLabel: 'DuckDB Concurrency 文档',
    sourceUrl: 'https://duckdb.org/docs/stable/connect/concurrency',
  },
];
