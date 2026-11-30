export interface VersionMilestone {
  version: string;
  codename: string;
  releaseDate: string;
  lifecycle: string;
  headline: string;
  highlights: {
    title: string;
    detail: string;
  }[];
}

export interface FutureReleaseBrief {
  version: string;
  codename: string;
  status: string;
  timeline: string;
  summary: string;
  features: {
    name: string;
    detail: string;
  }[];
  enterpriseNote: string;
}

export const UPGRADE_TIMELINE_MILESTONES: VersionMilestone[] = [
  {
    version: 'v1.3',
    codename: 'Ossivalis',
    releaseDate: '2025 年 5 月',
    lifecycle: '功能演进版（已停止维护）',
    headline: '空间连接专用算子与嵌入式并发基线强化',
    highlights: [
      {
        title: '专用 SPATIAL_JOIN 执行算子',
        detail:
          '引入原生空间连接算子，替代传统嵌套循环扫描，地理多边形相交与空间围栏匹配性能大幅改善。',
      },
      {
        title: 'Python 风格 Lambda 与语法净化',
        detail:
          '弃用易与 JSON 提取符号冲突的旧式单箭头（->）Lambda 写法，统一 SQL 函数式表达体验，并升级 Linux glibc 2.28 运行时基线。',
      },
      {
        title: '多线程嵌入式并发稳定性提升',
        detail:
          '大量修复 Python/Java 多线程共享连接与并发 Parquet 扫描边界条件，进一步降低高吞吐谓词下推开销。',
      },
    ],
  },
  {
    version: 'v1.4 LTS',
    codename: 'Andium',
    releaseDate: '2025 年 9 月',
    lifecycle: '首个 LTS 版（已于 2026-11-17 结束社区支持 EOL）',
    headline: '确立 LTS 生命周期制度、文件加密、排序引擎重写与初步 Iceberg 写入',
    highlights: [
      {
        title: '原生 AES-256-GCM 文件加密与 MERGE INTO',
        detail:
          '支持在 ATTACH 时传入 ENCRYPTION_KEY 参数直接对 .duckdb 文件加密；在核心引擎中支持标准 SQL MERGE INTO Upsert 语法。',
      },
      {
        title: '全新重写排序引擎',
        detail:
          '基于改进的 k-路归并（k-way merge）算法重构外部排序；官方基准显示多数大表排序场景显著提速（具体加速比视并发与数据特征而异，单线程特定场景亦可能存在波动）。',
      },
      {
        title: 'Iceberg 扩展写入起步与生命周期节点',
        detail:
          'v1.4 引入 Iceberg 基础写入能力（注：MERGE INTO 与分区 INSERT/UPDATE 于 v1.5.3 补充）。该版本已于 2026 年 11 月 17 日到达 EOL，存量系统应规划升级。',
      },
    ],
  },
  {
    version: 'v1.5.0 – 1.5.5',
    codename: 'Variegata',
    releaseDate: '2026 年 3 月 – 7 月',
    lifecycle: '本研究升级基准（1.5 分支延保至 2027-03）',
    headline: 'DuckLake 1.0、Iceberg 1.5.3 增量合并与分区更新、Quack 服务端协议与 1.5.5 加固',
    highlights: [
      {
        title: 'DuckLake 1.0、Iceberg 1.5.3 增量写入与 Lance',
        detail:
          'v1.5.2 稳定 DuckLake 1.0（数据内联、排序表、分桶与删除缓冲区）；v1.5.3 在 Iceberg 扩展正式新增 MERGE INTO（iceberg#788）与分区表 INSERT/UPDATE 支持（iceberg#879；官方博文明确暂未包含 DELETE 与 V3 写特性）；v1.5.1 新增 Lance 湖仓读取。',
      },
      {
        title: '核心内置 GEOMETRY 与新 CLI',
        detail:
          '将空间几何类型直接内建至核心引擎无需额外加载扩展；重写支持暗/亮主题与内置分页器的现代化 CLI 终端。',
      },
      {
        title: 'Quack 核心扩展初探（v1.5.3+）与多表 Join 优化',
        detail:
          'v1.5.3 引入 quack 核心扩展与 HTTP Client-Server 服务端协议雏形（quack_serve）；升级复杂多表 Hash Join 检测。（注：CONNECT SQL 语句属于 2.0 正式能力）。',
      },
    ],
  },
];

export const V155_HARDENING_HIGHLIGHTS = [
  {
    area: '元数据统计边界修正',
    title: '修复多 RowGroup 128-bit DECIMAL 的 RETURN_STATS 极值反转（#23693）',
    detail:
      '修正写文件阶段 RETURN_STATS 跨多个 RowGroup 时 128-bit（精度 19–38）DECIMAL min/max 统计信息反转缺陷；该问题不影响内存计算结果，且 18 位及以下精度（如推荐的 DECIMAL(18,4)）使用 64-bit 整数存储而不受其影响。',
  },
  {
    area: '内存溢写稳定',
    title: '缓解 TemporaryMemoryManager 死锁与 Radix 扩容边界',
    detail:
      '修复并发 Out-of-Core 磁盘溢写时临时内存管理器的特定死锁及外部哈希聚合基数增长限制；注：若临时盘耗尽或不可溢写算子超限，系统仍可能触发 OOM。',
  },
  {
    area: '并发 DDL/DML 安全',
    title: '修复 ALTER / INSERT 竞态与 DROP COLUMN 元数据记账',
    detail:
      '消除表结构变更（ALTER/DROP COLUMN）与并发写入同时触发时的元数据错乱及 C-API 标量绑定子查询异常，奠定稳态生产基线。',
  },
];

export const FUTURE_RELEASES: FutureReleaseBrief[] = [
  {
    version: 'DuckDB v1.5.6',
    codename: 'Variegata 维护补丁版',
    status: '已发布（2026 年 9 月 28 日）',
    timeline: 'v1.5 分支社区支持延至 2027 年 3 月（由 2.0.0 公告宣布）',
    summary:
      'v1.5.6 本身为常规 Bugfix 与正确性维护补丁版；随后 DuckDB 在 2026 年 10 月发布的 v2.0.0 公告中正式宣布将 1.5 分支支持周期延长至 2027 年 3 月，配合保持 pre-2.0 存储格式兼容，平滑承接 2026-11-17 EOL 的 v1.4 LTS 迁移窗口。',
    features: [
      {
        name: '存储格式兼容窗口',
        detail: '可直接读取并原地兼容现有 v1.4/v1.5.5 数据库文件，无需立即执行跨大版本物理库重建。',
      },
      {
        name: '平滑衔接 v1.4 LTS EOL',
        detail: '为已完成合规审计、暂不急于启用 2.0 新存储格式的金融机构提供长达数月的稳定过渡期。',
      },
    ],
    enterpriseNote:
      '建议当前仍运行在已 EOL 的 v1.4 LTS（或更早版本）生产链路优先评估升级至 v1.5.5 / v1.5.6 稳态线。',
  },
  {
    version: 'DuckDB v2.0.0 / 2.0.1 LTS',
    codename: 'Cinnamon Teal（桂红鸭）',
    status: '已正式发布（2026 年 10–11 月）',
    timeline: '现行 LTS 长期支持大版本（社区至少支持至 2027 年 10 月）',
    summary:
      'DuckDB 迄今最大规模的架构代际升级（累计近 20,000 次提交），正式将 1.5.3 试水的 Quack 服务端协议、原生异步 I/O、一等公民 VARIANT 与新存储格式推向 LTS 生产周期（至少支持至 2027 年 10 月），并宣布将 1.5 系列延保至 2027 年 3 月。',
    features: [
      {
        name: '正式引入 CONNECT 语句与 Quack Client-Server',
        detail:
          '在 1.5.3 Quack 扩展基础上，DuckDB 2.0 正式推出 SQL CONNECT 语句及 CLI `-serve` / `-connect` 模式，支持无缝切换至远端 DuckDB、PostgreSQL 与 MySQL 会话。',
      },
      {
        name: '原生异步 I/O 引擎（Async I/O）',
        detail:
          '重构 I/O 调度为非阻塞异步模型，大幅改善高并发扫描 S3/OSS 对象存储 Parquet 时的线程利用率，面向高核数云主机扩展吞吐。',
      },
      {
        name: '一等公民 VARIANT、Triggers 与 NEAREST 相似性连接',
        detail:
          '原生提供列式压缩的半结构化 VARIANT 类型；新增数据库 Triggers（触发器）以及内置 Top-K NEAREST 相似性连接算子。',
      },
      {
        name: 'AI Agent Mode 与可扩展 SQL 解析器',
        detail:
          'CLI 新增专为 LLM/AI 助手设计的 Agent Mode（精简输出 Token 与报错信息）；启用可扩展 SQL 解析器，允许第三方扩展定义新语法关键字。',
      },
      {
        name: 'v2.0.1 LTS 引入 Sirius GPU 扩展与 MERGE 多匹配回退行为（2026 年 11 月）',
        detail:
          '2.0.1 LTS 引入 NVIDIA GPU 加速的 Sirius 核心扩展；同时注意：2.0.0 曾将“MERGE INTO 同一目标行匹配多条源行”改为报错，但 2.0.1 因性能回退撤销该校验并恢复 1.x 行为（正式修复排在 2.1），SCD2 合并前须在源表按业务键去重。',
      },
    ],
    enterpriseNote:
      '存储格式回滚说明（迁移指南）：只有 2.0 新建的数据库文件默认采用新存储格式（Storage v69，1.5.x 无法读取，如需兼容可在建库时设置 storage_compatibility_version = \'v1.5.0\'）；已有旧版数据库文件被 2.0 打开写入后仍保持原存储版本，1.5.x 依然可读，支持灰度回滚。',
  },
  {
    version: 'DuckDB v2.1.0',
    codename: 'Islandica（官方路线图前瞻 · 不保证按期交付）',
    status: '路线图规划中（非承诺交付清单）',
    timeline: '官方路线图（明确声明不保证在未来一年内全部发布）',
    summary:
      '官方公开路线图列出了面向超多核扩展、传统数仓 SQL 完备度及多语言原生扩展生态的探索方向。需特别注意：DuckDB 官方明确声明路线图项目属于动态演进规划，不保证在未来 12 个月内按期全部交付。',
    features: [
      {
        name: 'NUMA 与超多核架构及自适应内存回收',
        detail:
          '探索针对多路服务器 NUMA 内存亲和性调优，以及支持时间衰减（Time-based Decay）、有界后台回收与全追踪的内存分配器。',
      },
      {
        name: 'MATCH_RECOGNIZE、PL/SQL 与物化视图增强',
        detail:
          '规划引入行模式匹配语法 MATCH_RECOGNIZE、存储过程（PL/SQL）与物化视图演进，进一步降低传统数仓迁移成本。',
      },
      {
        name: 'Rust / Go 官方扩展 SDK 与 FIPS 合规探索',
        detail:
          '推进 C API v2 稳定化、支持使用 Rust/Go 开发扩展、并行 Python UDF、Windows Out-of-Core 优化与 FIPS 合规加密方向。',
      },
    ],
    enterpriseNote:
      '选型纪律：切勿将尚在路线图中的未发布特性作为当前立项硬依赖；一切生产方案必须基于 v1.5.5/1.5.6 或 v2.0.1 LTS 已正式交付能力评估。',
  },
];

export const VERSION_UPGRADE_GUIDANCE = [
  {
    profile: '存量稳态生产 / 原 v1.4 LTS（已 EOL）用户',
    recommended: '优先平滑升级至 DuckDB v1.5.5 / v1.5.6',
    rationale:
      'v1.4 LTS 已于 2026-11-17 结束支持；v1.5.5/v1.5.6 修复了 128-bit DECIMAL 统计与溢写锁边界，支持加密与 DuckLake 1.0，且保留 pre-2.0 存储格式兼容，社区延保至 2027 年 3 月。',
  },
  {
    profile: '新立项高核数湖仓 / 需 CONNECT 与异步 I/O',
    recommended: '评估采用 DuckDB v2.0.1 LTS（支持至 2027-10）',
    rationale:
      '若业务依赖高并发 S3/OSS 异步扫描、VARIANT 半结构化处理、正式 CONNECT 客户端-服务端切换或 AI Agent Mode，可基于 v2.0.1 LTS 启动 PoC（若使用 MERGE INTO 做 SCD2 合并，须在源表预先去重以规避多匹配已知行为）。',
  },
  {
    profile: '跨版本（1.x → 2.0）安全迁移与回滚规范',
    recommended: '开放格式底表 + 按需控制存储兼容版本',
    rationale:
      '2.0 打开旧版文件写入时仍保持原存储格式，但 2.0 新建库默认使用 Storage v69（1.5.x 不可读）。推荐底表保留 Parquet/Iceberg 开放格式；若需保留 1.5.x 回滚可读性，新建库可显式指定 storage_compatibility_version = \'v1.5.0\'。',
  },
];

export interface LicenseGovernanceItem {
  aspect: string;
  title: string;
  detail: string;
}

export interface CommunityMetricItem {
  value: string;
  label: string;
  context: string;
}

export const LICENSE_AND_GOVERNANCE: LicenseGovernanceItem[] = [
  {
    aspect: '开源许可协议',
    title: 'MIT License（永久宽松开源，无商业传染条款）',
    detail:
      'DuckDB 核心引擎及 DuckLake、Quack 等“Duck Stack”核心组件均以 MIT 协议发布。企业内部部署、商业软件内嵌或闭源封装仅需保留版权与许可声明，无需开源衍生业务代码；但代码许可不包含 DuckDB 名称与 Logo 商标的商业背书授权。',
  },
  {
    aspect: 'IP 与治理架构',
    title: 'Stichting DuckDB Foundation（荷兰独立非营利基金会）',
    detail:
      '全部核心知识产权、版权与商标均由独立非营利基金会 Stichting DuckDB Foundation 持有（创始人 Hannes Mühleisen、Mark Raasveldt 与 Peter Boncz 任理事），通过章程保障核心软件永久保持 MIT 开源，绝缘于商业资本变动。',
  },
  {
    aspect: '商业并购隔离与扩展合规',
    title: 'DuckLabs（原 DuckDB Labs，AWS 子公司）治理分离 + 第三方扩展审查',
    detail:
      '原工程商业服务团队 DuckDB Labs 已于 2026 年更名为 DuckLabs 并加入 AWS，但核心项目路线图与 IP 仍由独立非营利基金会掌控，不构成单云锁定或闭源风险；需注意第三方 Community Extensions 可能采用 Apache-2.0 或 BSD 等不同协议，生产引入非官方 Core 扩展前须逐一核对 LICENSE。',
  },
];

export const COMMUNITY_ACTIVITY_METRICS: CommunityMetricItem[] = [
  {
    value: '43,400+',
    label: 'GitHub Stars（duckdb/duckdb）',
    context: '2024.12 达 25K、2025.06 达 30K、2026.08 破 40K，2026-11-27 GitHub API 核实达 43,419（已核实）',
  },
  {
    value: '339+（含匿名 1,012+）',
    label: 'GitHub 核心仓库注册贡献者（2026-11-27）',
    context: 'GitHub API 核实 duckdb/duckdb 含 339 位登录注册贡献者（计入匿名提交总计 1,012+），持续覆盖引擎与核心扩展',
  },
  {
    value: '5,000万–8,400万+',
    label: 'PyPI 月均下载量（2026）',
    context: 'Python 包月下载量从 2024 年底 ~750 万增长至 2026 年千万至八千万量级（日均百万次以上）',
  },
  {
    value: '近 20,000 Commits',
    label: 'v2.0.0 单代研发提交密度',
    context: '双轨 LTS 维护（v1.5.6 至 2027-03、v2.0 LTS 至 2027-10），定期举办 DuckCon 社区大会',
  },
];
