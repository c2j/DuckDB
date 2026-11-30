import type { EvidenceTier } from './reportData';

export type { EvidenceTier };

export interface FinanceCaseStudy {
  id: string;
  tabLabel: string;
  index: string;
  organization: string;
  evidenceTier: EvidenceTier;
  sourceUrl: string;
  sourceLabel: string;
  verifiedAt: string;
  regionTag: string;
  subSector: string;
  headline: string;
  dataScale: string;
  background: string;
  challenge: string;
  architectureSolution: string;
  keyComponents: string[];
  metrics: {
    value: string;
    label: string;
    context: string;
  }[];
  sqlTitle: string;
  sqlCode: string;
  lessonsAndGovernance: string[];
}

export interface FinanceSubsectorFit {
  scenario: string;
  recommendedArch: string;
  typicalLatency: string;
  notSuitableFor: string;
}

export const FINANCE_CASE_STUDIES: FinanceCaseStudy[] = [
  {
    id: 'arcesium',
    tabLabel: 'Arcesium · SwiftLake 金融湖仓架构',
    index: '01',
    organization: 'Arcesium（D. E. Shaw 拆分机构级金融数据平台 · SwiftLake 开源项目）',
    evidenceTier: 'A · 官方文档/代码可核实',
    sourceUrl: 'https://github.com/arcesium/swiftlake',
    sourceLabel: 'GitHub: arcesium/swiftlake（最近推送 2025-08-13 · 35 Stars）',
    verifiedAt: '2026-11-27',
    regionTag: '全球机构资管 · 开源湖仓架构验证',
    subSector: '对冲基金投后管理 / 持仓状态合并 / 交易对账',
    headline: 'Java 服务内嵌 DuckDB + Apache Iceberg，开源 SwiftLake 解决单节点事务与 SCD2 合并',
    dataScale: '按投资组合（Portfolio）分区切分的 GB–TB 级批量入湖与导出作业（公开文档未附完整生产审计数字）',
    background:
      'Arcesium 源自全球量化对冲基金 D. E. Shaw，为机构资产管理人提供投后处理、多资产持仓估值及复杂对账服务，需同时满足严格审计追溯、SCD1/SCD2 历史状态跟踪与按组合独立调度需求。',
    challenge:
      '传统分布式大数据框架对于中等体量的按组合切片作业存在冷启动调度重、资源冗余问题；同时，早期 DuckDB 原生 Iceberg 扩展尚不具备完整的生产级写入与 SCD 合并能力。',
    architectureSolution:
      'Arcesium 在 Java 生态内构建并开源了 SwiftLake 桥梁库，通过进程内嵌入 DuckDB 处理面向 S3/对象存储 Apache Iceberg 表的高并发快照读取、本地磁盘缓存、Hidden Partitioning 与 SCD1/SCD2 增量合并（以 Java 进程内嵌入式执行替代重型分布式计算集群）。',
    keyComponents: [
      'Java 进程内嵌入式 DuckDB 引擎',
      'Apache Iceberg 开放表格式（ACID 快照 + Time Travel + 隐藏分区）',
      '官方开源 SwiftLake 库（DuckDB × Iceberg SCD1/SCD2 批处理与增量合并桥接）',
    ],
    metrics: [
      {
        value: 'SCD1 / SCD2',
        label: '官方开源核实合并能力',
        context: 'SwiftLake 仓库证实支持基于 DuckDB 的 Iceberg 增量插入/更新/拉链与 Hidden Partitioning',
      },
      {
        value: '2025-08-13',
        label: '仓库最近代码推送时间',
        context: 'arcesium/swiftlake 公开仓库约 35 Stars，引入前须评估长期维护活跃度',
      },
      {
        value: '跨芯片交叉校验',
        label: '已公开的工程踩坑经验',
        context: '公开复盘指出需关注 x86 与 ARM 混跑一致性及嵌套 STRUCT 演进边界',
      },
    ],
    sqlTitle: '持仓市值日变动核算（Hold-Only MTM Change）SQL 模式（严格限定数量未变且非零持仓）',
    sqlCode: `-- 严格仅核算连续两日持仓股数未发生交易变化且非零持仓的市值日变动（Hold-Only MTM Change）
-- 注意：新建仓、清仓或数量变动涉及当日净成交现金流、佣金税费与公司行为，不在此纯持仓公式核算范围内
WITH latest_positions AS (
  SELECT
    portfolio_id, security_id, qty, market_value_usd
  FROM iceberg_scan('s3://arcesium-lake/prod/portfolio_positions')
  WHERE valuation_date = DATE '2026-11-25'
    AND portfolio_id IN ('PF_ALPHA_01', 'PF_MACRO_09')
),
prior_positions AS (
  SELECT portfolio_id, security_id, qty AS prev_qty, market_value_usd AS prev_mv
  FROM iceberg_scan('s3://arcesium-lake/prod/portfolio_positions')
  WHERE valuation_date = DATE '2026-11-24'
    AND portfolio_id IN ('PF_ALPHA_01', 'PF_MACRO_09')
)
SELECT
  coalesce(c.portfolio_id, p.portfolio_id) AS portfolio_id,
  count(*) AS unchanged_holdings_cnt,
  sum(c.market_value_usd - p.prev_mv)::DECIMAL(18, 2) AS hold_only_mtm_change_usd
FROM latest_positions c
FULL OUTER JOIN prior_positions p
  USING (portfolio_id, security_id)
WHERE c.qty = p.prev_qty
  AND c.qty <> 0
GROUP BY 1
ORDER BY hold_only_mtm_change_usd DESC;`,
    lessonsAndGovernance: [
      '跨文件 Schema 演进边界：读取多年跨度 Parquet/Iceberg 分片时需显式开启 union_by_name 处理新增字段，并验证复杂嵌套 STRUCT 类型在不同引擎版本间的兼容性；同时须关注 arcesium/swiftlake 最近更新停止于 2025-08-13 的维护现状。',
      '跨 CPU 架构结果一致性校验：混用 x86（AMD/Intel）与 ARM 架构节点执行“复杂窗口函数 + LEFT JOIN”时，必须建立跨芯片回归比对基线，核验数值与排序行为一致。',
    ],
  },
  {
    id: 'byzfunder-finqore',
    tabLabel: 'Byzfunder & FinQore · 风控与财务对账',
    index: '02',
    organization: 'Byzfunder & FinQore（北美信贷风控与 CFO 财务自动化 · MotherDuck 公开案例）',
    evidenceTier: 'B · 厂商/会议自报（非独立审计）',
    sourceUrl: 'https://motherduck.com/case-studies/finqore/',
    sourceLabel: 'MotherDuck 案例：FinQore（Byzfunder 同属 MotherDuck 案例）',
    verifiedAt: '2026-11-27',
    regionTag: '信贷审查 / 企业财务 SaaS',
    subSector: '信贷反欺诈流水审计 / 多期财务合并报表',
    headline: '银行流水审计提速至分钟级，重型财务合并管线据报从 8 小时压缩至 8 分钟',
    dataScale: '厂商公开案例自报规模：12 万笔对账单流水抽检 · 企业级财务总账与收入流水（未经独立第三方审计）',
    background:
      '中小微企业信贷机构 Byzfunder 需要在放款审批前深度核查申请人提交的银行流水；财务自动化平台 FinQore 则服务成长型企业 CFO，需要跨 ERP、支付网关与总账系统执行高频合并对账。',
    challenge:
      'Byzfunder 面对夹杂非结构化摘要文本的银行对账单，传统规则脚本难以快速交叉核验“未申报竞品借贷”；FinQore 原有运行在行存 PostgreSQL 上的重型财务聚合管线耗时达 8 小时，制约日结时效。',
    architectureSolution:
      'Byzfunder 采用 DuckDB / MotherDuck 结合 AI 文本分类模型对流水明细执行 SQL 向量化扫描与交叉比对；FinQore 将复杂财务聚合与 Revenue Cube 对账表从行存 PostgreSQL 迁至 DuckDB / MotherDuck 列式引擎。',
    keyComponents: [
      'DuckDB 高速正则与字符串向量化过滤（FSST 压缩）',
      'PostgreSQL 业务主库 + DuckDB 列式分析分层流水线',
      'MotherDuck 云端协同与按需算力（厂商自报实践）',
    ],
    metrics: [
      {
        value: '约 1 分钟',
        label: '12 万笔银行流水风险审计（自报）',
        context: 'Byzfunder 公开案例自报：交叉比对 AI 分类标签与规则缺口',
      },
      {
        value: '8h → 8m',
        label: '财务对账管线提速（厂商自报）',
        context: 'MotherDuck 案例自报 FinQore 从 Postgres 迁移核心批处理提速 60×（非独立审计）',
      },
      {
        value: '方言高兼容',
        label: '平滑承接多数 CTE 与窗口 SQL',
        context: 'DuckDB 语法贴近 PostgreSQL，但仍需针对特殊函数与空值规则回归核验',
      },
    ],
    sqlTitle: '银行对账单隐性多头借贷识别与净现金流核查 SQL 示例',
    sqlCode: `-- 在银行对账单中扫描隐性信贷还款关键词并按精确 DECIMAL 汇总现金流
WITH tagged_tx AS (
  SELECT
    applicant_id,
    tx_date,
    amount::DECIMAL(18, 2) AS amount_usd,
    description,
    regexp_matches(lower(description), '(mca|advance|lending|repay|factoring)') AS is_hidden_debt
  FROM read_parquet('s3://credit-underwriting/bank_statements/*.parquet')
  WHERE tx_date >= current_date - INTERVAL 180 DAY
)
SELECT
  applicant_id,
  count(*) FILTER (WHERE is_hidden_debt) AS suspected_debt_tx_cnt,
  sum(abs(amount_usd)) FILTER (WHERE is_hidden_debt)::DECIMAL(18, 2) AS hidden_repayment_total,
  sum(amount_usd)::DECIMAL(18, 2) AS net_cashflow_180d
FROM tagged_tx
GROUP BY 1
HAVING suspected_debt_tx_cnt >= 3
ORDER BY hidden_repayment_total DESC;`,
    lessonsAndGovernance: [
      '明确 TP/AP 边界：FinQore 并非用 DuckDB 替代用户登录或审批流事务库，而是仅将多表关联、跨期收入确认（ASC 606）与合并报表批处理剥离至列式引擎。',
      '字符串处理调优：对大规模对账单文本做正则匹配时，应先通过分区与金额区间过滤，再执行 regexp_matches 以降低 CPU 消耗。',
    ],
  },
  {
    id: 'atm-fintech',
    tabLabel: 'ATM.com · 高频微交易与特征计算',
    index: '03',
    organization: 'ATM.com（消费金融平台 · MotherDuck 公开案例）',
    evidenceTier: 'B · 厂商/会议自报（非独立审计）',
    sourceUrl: 'https://motherduck.com/case-studies/atm-com-analytics-costs-sql-expressibility/',
    sourceLabel: 'MotherDuck 案例：ATM.com',
    verifiedAt: '2026-11-27',
    regionTag: '消费金融 / ML 特征工程',
    subSector: '高频微交易分析 / 现金预支信用评分',
    headline: '从商业分布式内存库迁出分析负载，基础设施成本据报降至原支出的 35%–40%',
    dataScale: '厂商自报消费金融高频微交易行为流水（未披露独立第三方财务审计报告）',
    background:
      'ATM.com 为终端用户提供日常小额交易聚合、财务健康追踪及小额现金预支（Cash Advance）服务，需要高频构建用户的收入稳定性、透支倾向等机器学习风控特征。',
    challenge:
      '团队早期引入商业分布式内存数据库（SingleStore）支撑分析与特征加工。随着历史交易明细累积，常驻内存集群的节点扩容费用和软件许可成本带来明显负担。',
    architectureSolution:
      '将历史行为分析与离线/准实时机器学习特征工程从 SingleStore 迁移至基于对象存储 Parquet 的 DuckDB / MotherDuck 架构（结合 Hex 笔记本），并通过 Apache Arrow 对接 Python 训练脚本。',
    keyComponents: [
      'S3 Parquet 冷热分层存储替代全量内存常驻',
      'DuckDB 窗口特征提取 + Apache Arrow 零拷贝输入 Python ML 管线',
      'MotherDuck 按查询弹性计费（厂商自报）',
    ],
    metrics: [
      {
        value: '降至 35–40%',
        label: '分析底座支出占比（厂商自报）',
        context: 'MotherDuck 公开案例自报对比原 SingleStore 集群（非独立审计）',
      },
      {
        value: '列裁剪加速',
        label: '多周期窗口特征回溯',
        context: '基于 Parquet 按列扫描与向量化聚合减少冗余内存常驻',
      },
      {
        value: 'Zero-Copy',
        label: 'ML 特征直通模型训练',
        context: 'Arrow RecordBatch 指针直连训练框架，减少中间序列化拷贝',
      },
    ],
    sqlTitle: '微交易用户多时间窗口风险特征工程 SQL（Arrow 零拷贝输出）',
    sqlCode: `-- 一次性扫描分区 Parquet 构建 7/30/90 天滚动收入与透支特征
SELECT
  user_id,
  count(*) FILTER (WHERE tx_ts >= current_timestamp - INTERVAL 7 DAY) AS tx_cnt_7d,
  sum(amount::DECIMAL(18, 2)) FILTER (
    WHERE tx_type = 'PAYROLL' AND tx_ts >= current_timestamp - INTERVAL 30 DAY
  ) AS payroll_30d,
  stddev_samp(amount) FILTER (WHERE tx_ts >= current_timestamp - INTERVAL 90 DAY) AS spend_volatility_90d,
  count(*) FILTER (
    WHERE category = 'OVERDRAFT_FEE' AND tx_ts >= current_timestamp - INTERVAL 90 DAY
  ) AS overdraft_90d
FROM read_parquet('s3://fintech-lake/micro_transactions/dt=2026-*/*.parquet')
GROUP BY user_id;`,
    lessonsAndGovernance: [
      '适用模式甄别：面向终端用户 App 内实时展示的余额点查仍由在线 OLTP 库承担；迁移至 DuckDB 的是面向内部运营、风控建模与批量特征生成的分析扫描负载。',
      '内存与溢写控制：在单容器跑全量用户 90 天窗口特征时，须配置合理的 memory_limit 与 NVMe temp_directory，并在超限风险下按租户/分桶拆批运行。',
    ],
  },
  {
    id: 'quant-asof',
    tabLabel: '量化与支付 · ASOF / VWAP / quackiso 生态示范',
    index: '04',
    organization: 'TimeStored（Pulse/PeachQ 工具链）与 quackiso 开源生态',
    evidenceTier: 'D · 生态能力示范模式',
    sourceUrl: 'https://duckdb.org/docs/stable/sql/query_syntax/from',
    sourceLabel: 'DuckDB 官方 ASOF JOIN 文档',
    verifiedAt: '2026-11-27',
    regionTag: '量化投研工具 / 金融报文生态参考',
    subSector: 'Tick 行情滑点分析 / 真实成交量加权 VWAP / ISO 20022 解析',
    headline: '原生 ASOF JOIN 与社区扩展展示高频滑点归因与 ISO 20022 报文 SQL 化能力边界',
    dataScale: '工具生态与标准金融算法 SQL 范式示范（不作为具名券商或支付机构生产背书）',
    background:
      '在量化投研与跨境支付分析领域，研究者常需将非同步时间戳的成交与盘口报价对齐，或解析嵌套较深的 ISO 20022 / SWIFT XML 报文。DuckDB 提供了原生 ASOF JOIN 与扩展机制支撑此类桌面与分析任务。',
    challenge:
      '传统 SQL 引擎执行“寻找成交前最近一笔买卖盘报价”需要昂贵的不等值连接与排序；同时实务中极易忽略“同时间戳多笔报价随机截断”与“陈旧盘口失效（Quote TTL）”，或把简单算术均价误当成 VWAP。',
    architectureSolution:
      'TimeStored 等金融工具生态演示了 Python + DuckDB + Parquet 结合原生 ASOF JOIN 进行盘后 Tick 分析的可行路径；社区扩展 quackiso 则展示了用 SQL 直接读取解析 ISO 20022 报文 XML 的能力。',
    keyComponents: [
      '原生 ASOF JOIN 算子（配合同时间戳排序去重与 Quote TTL 时效窗口）',
      '窗口成交量加权平均价（SUM(price*qty) / SUM(qty) 真实 VWAP）',
      'quackiso 社区扩展（ISO 20022 / SWIFT XML 报文解析能力演示）',
    ],
    metrics: [
      {
        value: 'O(N log N)',
        label: 'ASOF JOIN 时序对齐复杂度',
        context: '相比传统不等式笛卡尔连接大幅减少中间状态与排序合并成本',
      },
      {
        value: 'MIT 协议',
        label: '零商业授权门槛',
        context: '适合独立投研人员与原型分析环境快速构建本地 Parquet 工作流',
      },
      {
        value: '扩展能力',
        label: 'ISO 20022 XML 报文读取',
        context: 'quackiso 提供格式解析能力验证，生产合规投产仍需严格测试校验',
      },
    ],
    sqlTitle: '含同时间戳确定性去重、5 秒盘口保鲜（TTL）与真实 VWAP 的 ASOF JOIN 范式',
    sqlCode: `-- 1. 通过 seq_id 对相同 quote_ts 的多笔盘口记录做确定性去重，消除 ASOF 随机命中
-- 2. 强制 5 秒报价 TTL 窗口，仅当匹配盘口未陈旧时计算相对中间价滑点（bps）
WITH dedup_quotes AS (
  SELECT symbol, quote_ts, seq_id, bid_px1, ask_px1
  FROM read_parquet('l1_quotes_20261125.parquet')
  QUALIFY row_number() OVER (PARTITION BY symbol, quote_ts ORDER BY seq_id DESC) = 1
)
SELECT
  t.trade_id,
  t.symbol,
  t.trade_ts,
  t.exec_price,
  t.exec_qty,
  q.bid_px1,
  q.ask_px1,
  CASE
    WHEN q.quote_ts >= t.trade_ts - INTERVAL '5 seconds' THEN (
      (t.exec_price - (q.bid_px1 + q.ask_px1) / 2.0)
      / nullif((q.bid_px1 + q.ask_px1) / 2.0, 0)
    ) * 10000
    ELSE NULL
  END AS mid_slippage_bps,
  sum(t.exec_price * t.exec_qty) OVER (
    PARTITION BY t.symbol
    ORDER BY t.trade_ts
    RANGE BETWEEN INTERVAL 1 MINUTE PRECEDING AND CURRENT ROW
  ) / nullif(
    sum(t.exec_qty) OVER (
      PARTITION BY t.symbol
      ORDER BY t.trade_ts
      RANGE BETWEEN INTERVAL 1 MINUTE PRECEDING AND CURRENT ROW
    ),
    0
  ) AS vwap_1m
FROM read_parquet('tick_trades_20261125.parquet') t
ASOF LEFT JOIN dedup_quotes q
  ON t.symbol = q.symbol AND t.trade_ts >= q.quote_ts;`,
    lessonsAndGovernance: [
      '公式口径与时效严审：同毫秒多笔报价须用 seq_id 确定性去重且加设 Quote TTL（如 5 秒）；滑点（bps）须按中间价归一化乘以 10,000，VWAP 须按 exec_qty 加权。',
      '实盘低延迟红线：DuckDB 适合盘后归因与策略研究；微秒/毫秒级实盘撮合、柜台风控仍须由 C++/Rust/FPGA 内存链路承担。',
    ],
  },
  {
    id: 'domestic-banks',
    tabLabel: '国内云 · RDS & pg_duckdb',
    index: '05',
    organization: '阿里云 RDS DuckDB（AliSQL / PolarDB）与 PostgreSQL pg_duckdb 生态',
    evidenceTier: 'A · 官方文档/代码可核实',
    sourceUrl: 'https://github.com/alibaba/AliSQL/blob/master/wiki/duckdb/duckdb.md',
    sourceLabel: 'GitHub: AliSQL DuckDB Wiki（及 PolarDB PG USING duckdb 官方文档）',
    verifiedAt: '2026-11-27',
    regionTag: '国内云数据库 / 轻量化 HTAP 参考拓扑',
    subSector: '业务库旁路慢 SQL 分流 / 冷热分区与湖仓混合查询',
    headline: '同进程双引擎、Row Binlog 回放与 PolarDB 列存融合：云上轻量化 HTAP 路径',
    dataScale: '适用于百 GB 至数 TB 业务流水旁路分析参考（具体金融机构生产实绩及 DBStack 专有云落地须以内部 PoC 核验为准）',
    background:
      '国内大量金融与政企中台系统构建在 MySQL（AliSQL）与 PolarDB / PostgreSQL 之上。运营大屏、宽表检索与合规抽检直接查询主库易造成行存 I/O 争抢；而独立建设外部同步集群又伴随运维复杂度上升。',
    challenge:
      '如何在降低外部同步链路复杂度的同时，隔离行存事务（OLTP）与列存分析（OLAP）的资源争抢，并明确方言兼容及专有云 DBStack 支撑边界？',
    architectureSolution:
      '阿里云 RDS DuckDB 体系包含双路线：MySQL 路线（AliSQL-DuckDB，内嵌 v1.5.2-dev736 快照）通过 `ENGINE = DuckDB`、Row Binlog 同步及 `duckdb_dml_in_batch` / `duckdb_sql_normalization`（默认 OFF）参数实现只读副本行列同步；PG 路线公开文档已核实支持 `USING duckdb`（依赖 `polar_csi` 与 `wal_level = logical`），而 2,000 字段宽表、冷分区降本 30%、DIMV 与 RoaringBitmap 属【待核验方案交流口径】；开源 PG 生态则采用 `pg_duckdb`。',
    keyComponents: [
      'MySQL 路线（AliSQL v1.5.2-dev736）：ENGINE = DuckDB + Row Binlog + duckdb_dml_in_batch / sql_normalization',
      'PG 路线（PolarDB PG）：官方 USING duckdb / polar_csi（2,000列/DIMV/RoaringBitmap/DBStack 须实测核验）',
      '开源对照与国产化适配：pg_duckdb（r[\'col\'] 语法）及 ARM64 / OBS S3 接口实测回归',
    ],
    metrics: [
      {
        value: 'v1.5.2-dev736',
        label: 'AliSQL 内嵌 DuckDB 快照版本',
        context: 'AliSQL 官方 Wiki 核实支持 ENGINE = DuckDB 与 duckdb_dml_in_batch 等参数',
      },
      {
        value: '非 100% 兼容',
        label: 'SQL 语法与类型需回归核验',
        context: 'AliSQL 官方文档明确说明行为并非与 InnoDB 完全一致，duckdb_sql_normalization 默认 OFF',
      },
      {
        value: '旁路资源隔离',
        label: '推荐部署于只读分析实例',
        context: '避免重型分析报表抢占在线核心事务库 CPU 与缓冲池内存',
      },
    ],
    sqlTitle: 'AliSQL `ENGINE = DuckDB` 建表与 pg_duckdb 正确括号语法混合查询示例',
    sqlCode: `-- 1. AliSQL 官方核实语法：创建 DuckDB 列存引擎表（注意：非 100% 等同 InnoDB 语义）
CREATE TABLE settlement_ledger_ap (
  tx_id BIGINT,
  branch_code VARCHAR(16),
  product_type VARCHAR(32),
  tx_date DATE,
  amount DECIMAL(18, 2)
) ENGINE = DuckDB;

-- 2. pg_duckdb 关联 PG 本地账户表与外部 Parquet（使用官方要求的 r['col'] 语法）
SET duckdb.force_execution = true;
SELECT
  acct.branch_id,
  count(*) AS tx_cnt,
  sum(hist['settlement_amount']::DECIMAL(18, 2)) AS total_amount
FROM public.active_accounts AS acct
JOIN read_parquet('s3://bank-archive/settlements_2026/*.parquet') AS hist
  ON acct.account_no = hist['account_no']::VARCHAR
WHERE acct.risk_level = 'HIGH'
GROUP BY 1;`,
    lessonsAndGovernance: [
      '核心交易与分析严格隔离：核心账户余额扣减、高并发支付网关仍应坚守 OceanBase、PolarDB、GaussDB 或 InnoDB 主库；DuckDB 仅用于只读分析副本或离线隔离区。',
      '拒绝“零改造”盲目承诺：切勿未经测试直接将复杂 MySQL 存储过程或隐式类型转换 SQL 切往 DuckDB 节点，必须依据 AliSQL/pg_duckdb 官方兼容矩阵做全量口径比对。',
    ],
  },
];

export const FINANCE_SUBSECTOR_MATRIX: FinanceSubsectorFit[] = [
  {
    scenario: '机构投后估值 / 资产组合对账（TB 级分区湖仓）',
    recommendedArch: 'Java/Python 微服务内嵌 DuckDB + Iceberg（参考 Arcesium SwiftLake 架构）',
    typicalLatency: '视切片大小呈秒级至分钟级（需 PoC 实测）',
    notSuitableFor: '跨数百 TB 无分区全量图关联',
  },
  {
    scenario: '量化投研 / Tick 行情回测与因子挖掘',
    recommendedArch: 'Python + DuckDB + Parquet + 原生 ASOF JOIN',
    typicalLatency: '适合交互式与批处理回测（避免 Pandas 内存膨胀）',
    notSuitableFor: '实盘微秒级低延迟撮合与柜台风控',
  },
  {
    scenario: '信贷反欺诈流水审计 / 监管报送预处理',
    recommendedArch: '隔离区单机 DuckDB + 字符串/正则向量化清洗',
    typicalLatency: '适合批量与抽检核查（需控制内存配额）',
    notSuitableFor: '高并发在线授信决策点查 API（>500 QPS）',
  },
  {
    scenario: '业务系统旁路报表分流',
    recommendedArch: '阿里云 RDS DuckDB 只读分析实例 / pg_duckdb（配合兼容验证）',
    typicalLatency: '视索引与列裁剪情况亚秒至数秒',
    notSuitableFor: '千人级外部 C 端大屏并发查询（宜用 ClickHouse/Doris）',
  },
];
