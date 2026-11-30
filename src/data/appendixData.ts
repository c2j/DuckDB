export interface DeepDiveTopic {
  id: 'reconciliation' | 'feature-engineering' | 'htap' | 'db-connectivity';
  index: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  leadSummary: string;
  referenceCases: string;
  architectureStages: {
    step: string;
    name: string;
    detail: string;
  }[];
  engineeringPrinciples: {
    heading: string;
    body: string;
  }[];
  codeTitle: string;
  codeLang: string;
  codeSnippet: string;
}

export const APPENDIX_TOPICS: DeepDiveTopic[] = [
  {
    id: 'reconciliation',
    index: '附 01',
    tabLabel: '金融对账与资金核对',
    title: '金融级对账（Reconciliation）架构拆解：确定性核对与可审计湖仓',
    subtitle: '参考 Arcesium SwiftLake（开源架构）与 FinQore（厂商自报案例）设计范式',
    leadSummary:
      '金融对账的核心痛点在于：多方数据源（银行回单、支付网关、托管行持仓、内部总账）格式异构、月末/行情峰值脉冲大、且监管要求每一笔差异都必须具备可追溯的不可变历史快照。DuckDB 凭借强类型 DECIMAL 精确计算、高性能 FULL OUTER JOIN 与 Iceberg 快照结合，可作为轻量化对账与差异归因计算层。',
    referenceCases: 'Arcesium SwiftLake（官方开源 Java+DuckDB+Iceberg 桥接） · FinQore（MotherDuck 厂商自报 8h→8m）',
    architectureStages: [
      {
        step: 'Step 01',
        name: '幂等清洗与 Schema 归一化',
        detail:
          '对账前常遇上游支付渠道或银行流水字段漂移。利用 DuckDB 原生 JSON/CSV 弹性读取与 union_by_name 机制，在入湖前完成币种统一、时区对齐与幂等键去重，落盘为标准 Parquet。',
      },
      {
        step: 'Step 02',
        name: 'SwiftLake 式 SCD2 拉链与快照核对',
        detail:
          '参考 Arcesium 开源的 SwiftLake 模式：在 Java 应用进程内嵌入 DuckDB 对接 Apache Iceberg，以快照隔离方式执行批量 Merge（SCD Type 1/2）与 Hidden Partitioning 写入，兼顾事务一致性与单节点高吞吐。',
      },
      {
        step: 'Step 03',
        name: '计算与 AI 检索严格隔离（RAG Safety）',
        detail:
          '参考 FinQore 实践：所有金额加减、汇率折算与勾稽核对必须由 DuckDB 确定性 SQL + DECIMAL(18,4) 完成，严禁大模型直接做算术；向量检索仅用于召回合同条款与差异备注。',
      },
    ],
    engineeringPrinciples: [
      {
        heading: '严禁使用 FLOAT/DOUBLE 核算金额，且必须先按业务主键聚合',
        body: '金融对账必须全链路强制使用定点数 DECIMAL(18, 4) 或整数分（BIGINT/HUGEINT），禁止使用 64 位 hash() 指纹替代精确金额比较；JOIN 前须先按真实业务对账键聚合防多对多放大。',
      },
      {
        heading: '基于 Iceberg Time Travel 的快照追溯',
        body: '每次对账批次生成独立 Iceberg Snapshot ID。审计复核时可通过历史快照重放当时一致的账本状态，满足金融合规留痕要求。',
      },
      {
        heading: '跨芯片平台一致性校验',
        body: '如 Arcesium 开源实践所提示，在混合部署 x86（AMD/Intel）与 ARM（Graviton/鲲鹏）执行复杂窗口核对时，需建立自动化回归比对基线验证口径一致。',
      },
    ],
    codeTitle: '跨账本精确聚合核对 SQL 范式（先按对账键汇总，显式分→元 DECIMAL 换算）',
    codeLang: 'SQL',
    codeSnippet: `-- 内部总账（Internal Ledger）与外部托管行回单（Custodian）双向精确核对
-- 注：sum(amount_cents) 返回 HUGEINT 防溢出；通过 ::DECIMAL(38,0) * 0.01::DECIMAL(3,2) 全程定点换算（禁止 / 100.0 走 DOUBLE 丢精度）
WITH internal_agg AS (
  SELECT
    account_id,
    trade_date,
    security_id,
    sum(amount_cents) AS int_cents,
    (sum(amount_cents)::DECIMAL(38, 0) * 0.01::DECIMAL(3, 2))::DECIMAL(18, 2) AS int_amount_usd
  FROM iceberg_scan('s3://fin-lake/internal_ledger')
  WHERE trade_date = DATE '2026-11-25'
  GROUP BY ALL
),
external_agg AS (
  SELECT
    account_id,
    trade_date,
    security_id,
    sum(settled_cents) AS ext_cents,
    (sum(settled_cents)::DECIMAL(38, 0) * 0.01::DECIMAL(3, 2))::DECIMAL(18, 2) AS ext_amount_usd
  FROM read_parquet('s3://custodian-feeds/2026-11-25/*.parquet')
  GROUP BY ALL
)
SELECT
  coalesce(i.account_id, e.account_id) AS account_id,
  coalesce(i.security_id, e.security_id) AS security_id,
  coalesce(i.int_amount_usd, 0.00) AS internal_amt_usd,
  coalesce(e.ext_amount_usd, 0.00) AS custodian_amt_usd,
  coalesce(i.int_amount_usd, 0.00) - coalesce(e.ext_amount_usd, 0.00) AS break_diff_usd,
  CASE
    WHEN i.account_id IS NULL THEN 'MISSING_INTERNAL'
    WHEN e.account_id IS NULL THEN 'MISSING_CUSTODIAN'
    WHEN i.int_cents <> e.ext_cents THEN 'AMOUNT_MISMATCH'
    ELSE 'MATCHED'
  END AS recon_status
FROM internal_agg i
FULL OUTER JOIN external_agg e
  USING (account_id, trade_date, security_id)
WHERE recon_status <> 'MATCHED';`,
  },
  {
    id: 'feature-engineering',
    index: '附 02',
    tabLabel: 'ML 特征计算与量化因子',
    title: '特征计算（Feature Engineering）深度集成：Feast 离线存储与零拷贝管线',
    subtitle: '基于 Feast DuckDB Offline Store、ATM.com（厂商自报案例）与 Arrow 实践',
    leadSummary:
      '机器学习与量化风控在特征生产阶段普遍面临两大难题：一是 Point-in-Time（时间点精确回溯）关联极易发生“未来数据穿越（Data Leakage）”且在分布式集群中代价高昂；二是 SQL/Parquet 数据拉取到 Python 训练框架的序列化开销显著。DuckDB 已成为开源特征库 Feast 的官方离线存储引擎，并与 Apache Arrow 构成了轻量级特征管线。',
    referenceCases: 'Feast（官方 feast[duckdb] 离线存储） · ATM.com（MotherDuck 厂商自报成本降至 35%–40%）',
    architectureStages: [
      {
        step: 'Step 01',
        name: 'Feast + Ibis 声明式 Point-in-Time Join',
        detail:
          '开源特征存储 Feast 内置 DuckDB Offline Store。底层通过 Ibis 将样本时间戳与历史特征表的 Point-in-Time 关联自动翻译为 DuckDB SQL（含 ASOF 与 TTL 有效期约束），规避未来信息泄露。',
      },
      {
        step: 'Step 02',
        name: '多时间窗口向量化聚合（Rolling Features）',
        detail:
          '参考 ATM.com 自报实践：使用 Hex/Python 直连 DuckDB/MotherDuck，一次性扫描 S3 Parquet 构建 7/30/90 天滚动收入均值、消费波动率及透支计数特征。',
      },
      {
        step: 'Step 03',
        name: 'Arrow Zero-Copy 直通训练与在线同步',
        detail:
          '计算结果无需落盘 CSV，直接通过 .arrow() 以零拷贝内存指针送入 XGBoost / LightGBM / PyTorch 训练，同时将最新特征快照推送至 Redis / Dragonfly 供线上低延迟推理。',
      },
    ],
    engineeringPrinciples: [
      {
        heading: '时间点一致性（Point-in-Time Correctness）与 TTL 约束',
        body: '严格保证特征产生/可见时间 feature_timestamp <= event_timestamp（绝不能写反），并显式设置 TTL 过期窗口与同时间戳预聚合/确定性排序，防止过期特征或同毫秒多行随机截断污染样本。',
      },
      {
        heading: '避免 Pandas 物化中间大表',
        body: '把多表关联、空值填充、分位数截尾与类别编码全部留在 DuckDB SQL 层完成，只将最终紧凑的特征张量通过 Arrow 交还 Python。',
      },
      {
        heading: '线上线下职责解耦',
        body: 'DuckDB 负责高吞吐离线特征回溯与批量特征生成（Offline Store）；毫秒级高并发线上推理点查仍由 Redis / Dragonfly（Online Store）承担。',
      },
    ],
    codeTitle: 'Feast 风格 Point-in-Time 特征构建（含同时间戳预聚合与 TTL 保鲜校验）',
    codeLang: 'Python / SQL',
    codeSnippet: `import duckdb

# 1. 先按 (user_id, tx_ts) 对同时间戳多笔流水做确定性合并，再计算滚动窗口与 TTL 校验
feature_arrow = duckdb.sql("""
  WITH entity_labels AS (
    SELECT user_id, apply_ts, is_default
    FROM read_parquet('s3://ml-lake/credit_samples_2026.parquet')
  ),
  tx_by_ts AS (
    -- 关键：消除同毫秒多笔流水导致 ASOF 只取任意一行的偏差
    SELECT
      user_id,
      tx_ts,
      sum(amount) AS ts_amount,
      count(*) FILTER (WHERE is_overdraft) AS ts_overdraft_cnt
    FROM read_parquet('s3://ml-lake/user_tx_sorted/*.parquet')
    GROUP BY user_id, tx_ts
  ),
  rolling_tx AS (
    SELECT
      user_id,
      tx_ts AS feature_ts,
      avg(ts_amount) OVER (
        PARTITION BY user_id ORDER BY tx_ts
        RANGE BETWEEN INTERVAL 30 DAY PRECEDING AND CURRENT ROW
      ) AS avg_spend_30d,
      sum(ts_overdraft_cnt) OVER (
        PARTITION BY user_id ORDER BY tx_ts
        RANGE BETWEEN INTERVAL 90 DAY PRECEDING AND CURRENT ROW
      ) AS overdraft_cnt_90d
    FROM tx_by_ts
  )
  SELECT
    e.user_id,
    e.apply_ts,
    e.is_default,
    -- PIT 方向：feature_ts <= apply_ts，且强制 30 天 TTL 有效期
    CASE
      WHEN r.feature_ts >= e.apply_ts - INTERVAL 30 DAY THEN r.avg_spend_30d
      ELSE NULL
    END AS avg_spend_30d,
    CASE
      WHEN r.feature_ts >= e.apply_ts - INTERVAL 30 DAY THEN r.overdraft_cnt_90d
      ELSE 0
    END AS overdraft_cnt_90d
  FROM entity_labels e
  ASOF LEFT JOIN rolling_tx r
    ON e.user_id = r.user_id AND r.feature_ts <= e.apply_ts
""").arrow()  # Zero-Copy Arrow Table，可直接转入 PyTorch / XGBoost DMatrix`,
  },
  {
    id: 'htap',
    index: '附 03',
    tabLabel: 'RDS DuckDB (AliSQL/PolarDB) 与 HTAP',
    title: '轻量化 HTAP 与云原生融合：阿里云 RDS DuckDB（含 AliSQL 与 PolarDB）及 pg_duckdb',
    subtitle: '合并解析 MySQL Binlog 同步（AliSQL）与 PolarDB for DuckDB 列存/冷热分层/物化视图/DBStack 可行性',
    leadSummary:
      '阿里云 RDS DuckDB 体系包含 MySQL 路线（AliSQL-DuckDB，通过 ENGINE = DuckDB 与 Row Binlog 回放实现慢 SQL 旁路）与 PostgreSQL 路线（即 PolarDB for DuckDB，将 DuckDB 向量化列存融入共享存储与冷热分区体系）。配合开源 pg_duckdb，共同构成不依赖重型外部 ETL 的企业级 HTAP 路径；政企私有化采纳 PolarDB 方案前需重点评估 DBStack 底座可行性。',
    referenceCases: '阿里云 AliSQL-DuckDB（官方 GitHub Wiki，内嵌 v1.5.2-dev736） · PolarDB PG DuckDB 列存（官方文档 USING duckdb / polar_csi） · 方案交流口径（待独立核验：Oracle/司法/智驾/粮油/Mongo+CK/RoaringBitmap） · pg_duckdb',
    architectureStages: [
      {
        step: 'MySQL 路线 · AliSQL',
        name: 'ENGINE = DuckDB + Row Binlog 同步与批处理参数（v1.5.2-dev736）',
        detail:
          'AliSQL-DuckDB（基于 DuckDB v1.5.2-dev736 内嵌快照，非 1.5.5）通过 MySQL 可插拔存储引擎接口与 Row Binlog 实现主从行列同步；官方 Wiki 核实提供 duckdb_dml_in_batch、duckdb_data_import_mode、duckdb_update_modified_column_only 与 duckdb_sql_normalization（默认 OFF）等核心参数，承接慢 SQL 分流。',
      },
      {
        step: 'PG 路线 · PolarDB',
        name: '官方文档（USING duckdb / polar_csi）与交流口径区分',
        detail:
          '阿里云公开文档已核实 PolarDB PG 支持 DuckDB 列存表（CREATE TABLE ... USING duckdb，依赖 polar_csi 与 wal_level = logical），面向混合 DML 与复杂分析扫描。而「2,000 字段宽表上限」「冷分区降本至约 30%」「增量物化视图（DIMV）」「时序算子」及「RoaringBitmap 人群圈选」均属【待核验方案交流口径（未见公开独立官方文档）】，立项须以实际发布版本实测为准。',
      },
      {
        step: '案例边界与 DBStack',
        name: '待核验交流案例版图 + DBStack 专有云可行性评估',
        detail:
          '方案交流提及的 Oracle 数仓 AP 转 TP、司法大数据挖掘、智驾数据标签挖掘、快消粮油亚秒级营销及 MongoDB + ClickHouse 收敛目前均为【待核验交流口径（未见公开独立 DuckDB 专项审计）】。私有化依赖 DBStack 底座时，须先查验专有云发行清单是否已包含对应列存插件，并核实机房是否具备专有云 OSS 配套。',
      },
    ],
    engineeringPrinciples: [
      {
        heading: 'GTID Row Binlog 同步与方言适配边界（AliSQL）',
        body: 'AliSQL 官方 Wiki 明确指出：ENGINE = DuckDB 借助 Row Binlog 同步至只读分析节点，并提供 duckdb_dml_in_batch 与 duckdb_sql_normalization（默认 OFF）进行批写入及 SQL 规范化；官方同时声明其语义并非与 InnoDB 100% 一致，迁移前须完整比对。',
      },
      {
        heading: 'DBStack 专有云可行性核验 1：版本对齐与 OSS 硬件底座',
        body: '交流口径常提示 DBStack 发行版会滞后公有云发布节奏（非固定周期保证），立项前须与厂商核对目标 DBStack 版本是否已集成 USING duckdb / polar_csi 及物化视图等插件；且冷分区归档降本高度依赖专有云 OSS 对象存储层，纯全闪 SAN 机房难以兑现同等级降本。',
      },
      {
        heading: 'DBStack 专有云可行性核验 2：RO 算力隔离与宽表 PoC',
        body: '宽表扫描、集合运算与物化视图刷新消耗大量内存带宽，须拆出独立只读分析节点（RO）严防反噬 TP 主库；并用真实脱敏宽表实测规避 PG 行存 ~1,600 列上限后的读写 SLA（并与开源 pg_duckdb 逻辑复制路径做选型对照）。',
      },
    ],
    codeTitle: 'RDS DuckDB（AliSQL / PolarDB 官方 USING duckdb）与 pg_duckdb 协同范式',
    codeLang: 'SQL',
    codeSnippet: `-- 方案 A：阿里云 RDS MySQL (AliSQL-DuckDB，Wiki 说明 duckdb_sql_normalization 默认 OFF)
SET SESSION duckdb_sql_normalization = ON;
SELECT merchant_category, date_trunc('day', settle_time) AS biz_day, sum(fee_amount) AS total_fee
FROM prod_ledger.settlement_orders
WHERE settle_time >= NOW() - INTERVAL 30 DAY
GROUP BY 1, 2;

-- 方案 B：阿里云 PolarDB PG 官方文档核实语法（依赖 polar_csi 与 wal_level = logical）
CREATE TABLE adas_perception_tags (
  frame_ts TIMESTAMPTZ, clip_id TEXT, weather_tag TEXT, corner_case TEXT
) USING duckdb;  -- 面向分析扫描的 DuckDB 列存表；RoaringBitmap/DIMV 函数接口请以实装版本手册为准

-- （概念示意 · 需核实具体插件函数名）RoaringBitmap 标签人群交集运算模式：
SELECT rb_cardinality(
  rb_and(
    (SELECT user_bitmap FROM segment_bitmaps WHERE tag_name = 'fmcg_grain_oil_buyer'),
    (SELECT user_bitmap FROM segment_bitmaps WHERE tag_name = 'active_7d')
  )
) AS target_audience_cnt;

-- 方案 C：开源 PostgreSQL pg_duckdb（注意外部表函数列必须使用 r['col'] 语法）
SET duckdb.force_execution = true;
SELECT p.region, sum(r['tx_amount']::DECIMAL(18, 2)) AS total_tx_amount
FROM pg_catalog_customers p
JOIN read_parquet('s3://pg-archive/orders_2026/*.parquet') r ON p.cust_id = r['cust_id']::BIGINT
GROUP BY 1;`,
  },
  {
    id: 'db-connectivity',
    index: '附 04',
    tabLabel: 'GaussDB / PolarDB / TDSQL 连通性',
    title: '企业级与云原生数据库连通性详析：GaussDB 企业版、PolarDB 与 TDSQL',
    subtitle: '剖析无线协议兼容性、国密 SM3/SHA-256 握手差异、分布式 Proxy 分片边界与对象存储解耦方案',
    leadSummary:
      '国内企业落地 DuckDB 时，核心业务数据常托管于华为 GaussDB 企业版、阿里云 PolarDB 或腾讯云 TDSQL。虽然三者均兼容 PostgreSQL 或 MySQL 线协议，但在国密认证算法、分布式代理分片路由、高精度数值映射与系统目录（Catalog）上存在明显工程差异，切忌简单套用“标准开源库直连”假设。',
    referenceCases: '华为 GaussDB（openGauss 协议/SM3 认证） · 阿里云 PolarDB（PG 列存/MySQL/Paimon） · 腾讯云 TDSQL（Proxy 分片与双协议）',
    architectureStages: [
      {
        step: '华为 GaussDB',
        name: 'openGauss 协议差异、SM3/SHA-256 认证与 OBS 旁路',
        detail:
          'DuckDB 官方 postgres 扩展内置标准上游 libpq；而 GaussDB/openGauss 企业版默认常启用 SHA-256 或国密 SM3 认证（password_encryption_type=2/3），直接 ATTACH 易握手失败。可选路径为社区适配扩展（duckdb-opengauss-scanner / 定制 libpq）、经厂商 ODBC 桥接，或由 GaussDB 导出至华为云 OBS Parquet 再由 DuckDB 直读。',
      },
      {
        step: '阿里云 PolarDB',
        name: 'PG 原生列存（见附 03）、duckdb-paimon 与 PolarRO 直连',
        detail:
          'PolarDB PG 版作为 RDS DuckDB 家族的重要分支，原生内置 DuckDB 列存、OSS 冷分区与物化视图能力（详见附 03），外部联邦可直接使用标准 postgres 扩展、duckdb_fdw 或 PolarDB 团队开源的 duckdb-paimon 直读 Paimon 湖表；PolarDB MySQL 版则通过 DuckDB mysql 扩展挂载 PolarRO 只读节点，或直接开启 AliSQL-DuckDB。',
      },
      {
        step: '腾讯云 TDSQL',
        name: 'MySQL/PG 双线协议、Proxy 接入锚定与分片边界',
        detail:
          'TDSQL-C（MySQL/PG）与 TDSQL 分布式版可分别通过 DuckDB mysql 或 postgres 扩展接入。接入分布式分片版时必须连接统一 Proxy/协调节点（直连底层物理 Shard 会导致全局聚合漏数）；且跨全分片扫描或频繁探测 INFORMATION_SCHEMA 会加重 Proxy 负载，大表分析建议由 Binlog/CDC 归档 COS Parquet 后直读。',
      },
    ],
    engineeringPrinciples: [
      {
        heading: '警惕协议“形似而神异”的认证与类型陷阱',
        body: 'GaussDB 的 SM3 认证拦截、MySQL 扩展连接串须采用 PG 键值格式（host=... port=...）、以及 MySQL SUM(BIGINT) 返回 DECIMAL(41,0) 超出 DuckDB 38 位 DECIMAL 上限等问题，均须在联调阶段显式验证与 CAST 规避。',
      },
      {
        heading: 'Native 扩展 vs ADBC vs ODBC 的传输取舍',
        body: '原生 mysql/postgres 扩展可下推简单 WHERE/投影但不可下推 DuckDB 专有函数；ADBC（adbc_scanner）基于 Arrow 零拷贝吞吐高但国产商业库普遍缺乏原生 ADBC 驱动；ODBC（需配 unixODBC）适合商业库兜底但行存转列存损耗明显。',
      },
      {
        heading: '生产读写隔离准则：只读节点或对象存储解耦优先',
        body: '严禁向生产核心 OLTP 主库高频发起无分区裁剪的 ATTACH 全表扫。推荐仅用 ATTACH 挂载少量实时维表或只读分析副本；百 GB 以上明细分析应先经 CDC 落盘至 OSS / OBS / COS 的 Parquet/Iceberg/Paimon 表。',
      },
    ],
    codeTitle: 'DuckDB 连通 PolarDB / TDSQL / GaussDB 与对象存储旁路实操范式',
    codeLang: 'SQL',
    codeSnippet: `-- 1. 阿里云 PolarDB MySQL 只读节点 / 腾讯云 TDSQL MySQL（务必连统一 Proxy 接入点，使用键值连接串）
INSTALL mysql; LOAD mysql;
ATTACH 'host=tdsql-proxy.internal user=ro_analyst password=*** port=3306 database=core_biz'
  AS tdsql_ro (TYPE MYSQL, READ_ONLY);

-- 注意：防 MySQL SUM(BIGINT) 溢出 38 位 DECIMAL 上限，建议显式转换为 DECIMAL(18, 2)
SELECT merchant_tier, sum(pay_amount)::DECIMAL(18, 2) AS total_pay
FROM tdsql_ro.orders_logical
WHERE biz_date >= DATE '2026-11-01'
GROUP BY 1;

-- 2. 阿里云 PolarDB PostgreSQL 只读节点（标准 postgres 扩展）
INSTALL postgres; LOAD postgres;
ATTACH 'dbname=analytics host=polardb-pg-ro.internal port=5432 user=ro_user'
  AS polar_pg (TYPE POSTGRES, READ_ONLY);

-- 3. 华为 GaussDB 企业版 / openGauss 接入注意事项
-- 方案 A：若启用 SHA-256 / 国密 SM3 认证，标准 libpq 会报错，需改用兼容适配扩展（如社区 duckdb-opengauss-scanner）或 ODBC 桥接：
-- ATTACH 'host=gaussdb-cn.internal port=8000 dbname=fin_core user=ro_user password=***' AS gauss_cn (TYPE opengauss);
-- 方案 B（大规模分析生产首选）：由 GaussDB 定期卸载至 OBS Parquet，DuckDB 直读彻底隔离 CN/DN 算力
SELECT biz_branch, count(*) AS cnt, sum(amt_cny::DECIMAL(18, 2)) AS total_cny
FROM read_parquet('s3://hw-obs-fin-lake/gauss_archive/dt=2026-11-*.parquet')
GROUP BY 1;`,
  },
];
