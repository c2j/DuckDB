export type GlossaryCategory = 'core' | 'storage' | 'finance' | 'ops';

export interface GlossaryTerm {
  id: string;
  term: string;
  fullName: string;
  category: GlossaryCategory;
  categoryLabel: string;
  aliases: string[];
  plainAnalogy: string;
  technicalDefinition: string;
  businessValue: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'htap',
    term: 'HTAP',
    fullName: 'Hybrid Transactional / Analytical Processing（混合事务与分析处理）',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['HTAP'],
    plainAnalogy:
      '就像一家超市把“前台收银台（记每一笔账）”和“后台财务盘点室（算全场月度利润）”合并在同一套系统里。既不影响前台结账速度，后台又能随时拉出最新报表。',
    technicalDefinition:
      '在同一数据库实例或紧耦合存储架构内，同时承载高并发低延迟行存事务（OLTP）与复杂列存扫描聚合查询（OLAP）的能力，通常通过双引擎隔离、Binlog/WAL 增量同步与多版本快照等机制实现资源隔离与秒级快照一致性。',
    businessValue:
      '企业不用再搭一套复杂的同步管道把数据从业务库搬去数仓，运维成本和报表延迟大幅降低。',
  },
  {
    id: 'oltp',
    term: 'OLTP',
    fullName: 'Online Transaction Processing（联机事务处理）',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['OLTP'],
    plainAnalogy:
      '相当于银行柜台或电商下单系统：每次只处理一笔很小的业务（比如“给张三扣款 50 元”），要求毫秒级完成、成千上万人同时操作也不能出错或算重。',
    technicalDefinition:
      '面向高频并发点查与短事务写入（INSERT/UPDATE/DELETE）的数据库工作负载，底层普遍采用行式存储（Row-oriented）与 B+Tree 索引，严格依赖 ACID 事务属性、行级锁与 WAL（预写日志）保证强一致性。',
    businessValue:
      'MySQL、PostgreSQL 等传统数据库最擅长此类工作，但让它们直接跑百万行统计大报表会严重卡顿。',
  },
  {
    id: 'olap',
    term: 'OLAP',
    fullName: 'Online Analytical Processing（联机分析处理）',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['OLAP'],
    plainAnalogy:
      '相当于月底总部的经营分析会：一次要翻阅过去一年的几亿条流水，算各省销售额、同比增速和客户复购率。它不频繁改单条数据，但要求一次汇总大量数据极快。',
    technicalDefinition:
      '面向大规模历史数据的多维聚合、窗口计算、复杂 Join 与全表扫描型负载。架构上通常结合列式存储、Zone Map 统计裁剪、向量化流水线执行与并行 Hash Join/Aggregation 进行高吞吐计算。',
    businessValue:
      'DuckDB 就是专门为 OLAP 打造的引擎，擅长快速扫描、统计、关联和出报表。',
  },
  {
    id: 'columnar',
    term: '列式存储',
    fullName: 'Columnar Storage（列式存储布局）',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['列式存储', '列存'],
    plainAnalogy:
      '传统“行存”像按个人简历装订成册，想统计全公司平均工资得把每个人的全部简历翻一遍；“列存”则是把所有人的“工资”单独抄在一张表里，只读这一页就能瞬间算完平均值。',
    technicalDefinition:
      '将表数据按列而非按行连续存放于物理存储页中的布局方式。同列数据类型一致，可应用字典编码（Dictionary）、游程编码（RLE）、Bit-packing 与 Zstd 等高压缩算法，并支持查询时只读取涉及列的列裁剪（Projection Pushdown）。',
    businessValue:
      '分析报表通常只关心几十个字段中的两三列，列存能直接跳过 90% 的无用读取，并大幅提高文件压缩率。',
  },
  {
    id: 'vectorized',
    term: '向量化执行',
    fullName: 'Vectorized Execution（向量化计算引擎）',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['向量化执行', '向量化计算', '向量化'],
    plainAnalogy:
      '传统数据库算账是“拿一个算盘珠拨一下、问一句下一步干嘛”；向量化则是“一次性把 2,048 笔账装进标准托盘”，用流水线批量连续算完，CPU 完全不用停下来等指令。',
    technicalDefinition:
      '基于火山模型的改进执行引擎，每次算子调用（`next()`）不再返回单行元组（Tuple-at-a-time），而是传递固定大小（DuckDB 默认 2,048 行）的紧凑列向量（DataChunk），显著摊薄虚函数调度开销并最大化 CPU L1/L2 缓存命中率。',
    businessValue:
      '这是 DuckDB 在普通单台电脑上就能跑出比传统数据库快几十倍的核心原因。',
  },
  {
    id: 'simd',
    term: 'SIMD',
    fullName: 'Single Instruction, Multiple Data（单指令多数据流）',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['SIMD'],
    plainAnalogy:
      '好比老师批改选择题，以前一次看 1 张卷子；SIMD 相当于把 8 张甚至 16 张答题卡叠在一起“一锤打孔”，下达一次指令同时完成多组数据的加法或比较。',
    technicalDefinition:
      '现代 CPU 提供的指令级数据并行扩展（如 x86 的 AVX2/AVX-512 或 ARM 的 NEON），允许单条 CPU 指令在宽寄存器（128/256/512-bit）上同时对多个定长数值执行相同算术、位运算或过滤掩码操作。',
    businessValue:
      '充分压榨现代服务器芯片的硬件算力，不加机器就能获得成倍的查询提速。',
  },
  {
    id: 'parquet',
    term: 'Parquet',
    fullName: 'Apache Parquet（开放列式文件格式）',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['Parquet'],
    plainAnalogy:
      '大数据时代的“超级压缩版标准化 Excel”：既把数据按列整齐压缩省空间（通常比 CSV 小 5–10 倍），还在文件末尾自带目录索引，查哪几行只下载对应的片段。',
    technicalDefinition:
      '开源自描述列式二进制文件格式，内部按 Row Group → Column Chunk → Page 三级组织，并在 Footer 元数据中保存各列 Min/Max 统计信息与页偏移量，使计算引擎可通过 HTTP Range Request 实现远程谓词下推与局部拉取。',
    businessValue:
      '不绑定任何一家数据库厂商，数据留在企业自己的云存储（OSS/S3）里，任何现代分析工具都能直接读取。',
  },
  {
    id: 'iceberg',
    term: 'Apache Iceberg',
    fullName: 'Apache Iceberg（开放数据湖表格式）',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['Apache Iceberg', 'Iceberg'],
    plainAnalogy:
      'Parquet 是单张文件，而 Iceberg 像给成千上万个 Parquet 文件配了一本“带历史版本号的总账本（目录）”。谁在什么时间改了哪批文件、想回退到昨天的数据版本，一目了然。',
    technicalDefinition:
      '构建于对象存储之上的开放湖仓表格式（Open Table Format），通过不可变 Metadata JSON、Manifest List 与 Manifest 文件树维护表级快照，提供原子性提交、Schema 演化、隐藏分区裁剪以及 Time Travel 快照回溯能力。',
    businessValue:
      '让云盘里的普通文件具备像专业数据库一样的“事务一致性”和“历史时间旅行回溯”能力。',
  },
  {
    id: 'arrow',
    term: 'Apache Arrow',
    fullName: 'Apache Arrow（内存列式标准接口）',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['Apache Arrow', 'Arrow'],
    plainAnalogy:
      '不同软件（比如数据库和 Python 算法工具）以前语言不通，传数据得先翻译打印成纸再重新录入；Arrow 规定了全行业统一的内存摆放格式，大家直接看同一块内存。',
    technicalDefinition:
      '跨语言的内存列式数据结构规范，定义了对齐的定长 Buffer、Validity Bitmap（空值位图）与 Offset 数组，并配套 Arrow C Data Interface 与 Arrow Flight RPC 协议，使不同引擎无需序列化/反序列化即可直接交换内存表对象。',
    businessValue:
      '让 DuckDB 与 Python、Pandas、PyTorch 等 AI 工具无缝接力，省去大量数据格式转换时间。',
  },
  {
    id: 'zerocopy',
    term: 'Zero-Copy（零拷贝）',
    fullName: 'Zero-Copy Memory Sharing（内存零拷贝互通）',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['Zero-Copy', '零拷贝'],
    plainAnalogy:
      '两位同事协作看一份报表，不再把文件复印一份递给对方，而是直接指着桌上的同一份原件一起看——既不花复印时间，也不多占一倍桌面空间。',
    technicalDefinition:
      '在同一进程地址空间内（例如 DuckDB 与 PyArrow/Polars 之间），通过传递 Arrow C Data Interface 内存指针与生命周期释放回调，使上下游算子直接读取同一物理内存页，消除数据缓冲区拷贝与 CPU 序列化损耗。',
    businessValue:
      '在量化和 AI 开发中避免内存翻倍溢出，大幅加快 SQL 分析结果送入机器学习模型的速度。',
  },
  {
    id: 'outofcore',
    term: 'Out-of-Core（磁盘溢写）',
    fullName: 'Out-of-Core Execution / Spill-to-Disk',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['Out-of-Core', 'Spill-to-Disk', '磁盘溢写'],
    plainAnalogy:
      '好比桌面（内存）只有这么大，摊不下 100 本账簿时，聪明的会计会把暂不用的账簿临时放进脚边的高速文件柜（固态硬盘），用完再拿回来，大幅降低直接卡死的风险。',
    technicalDefinition:
      '当 Hash Join、外部排序（External Sort）或大基数聚合的中间状态超出 `memory_limit` 时，执行引擎借助 Buffer Manager 将部分内存分区动态换出（Spill）至本地 `temp_directory` 临时磁盘文件并在需要时按块换入（注：若临时磁盘耗尽或不可溢写算子触达系统上限仍可能 OOM）。',
    businessValue:
      '让普通规格机器也能承担超出物理内存的数据关联，显著减少传统内存数据框工具常见的 OOM 中断。',
  },
  {
    id: 'binlog',
    term: 'Binlog',
    fullName: 'Binary Log（数据库二进制变更日志）',
    category: 'ops',
    categoryLabel: '云与运维',
    aliases: ['Binlog'],
    plainAnalogy:
      '数据库主库的“黑匣子流水账本”：业务每插入一条订单、修改一笔金额，都会按顺序记入这本流水账，备份库照着这本账回放一遍就能和主库一模一样。',
    technicalDefinition:
      '以 MySQL 为代表的事务数据库记录所有数据变更（DML）与结构变更（DDL）的逻辑二进制日志流（通常采用 Row-based 格式记录行前像/后像），是主从复制与 CDC（变更数据捕获）订阅的基准数据源。',
    businessValue:
      '阿里云 RDS DuckDB 正是靠直接读取主库 Binlog，实现了无需额外同步软件的自动化数据同步。',
  },
  {
    id: 'rowgroup',
    term: 'RowGroup',
    fullName: 'Row Group（行组：列式存储基本分块单元）',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['RowGroup', 'Row Group'],
    plainAnalogy:
      '打包货物时的“标准集装箱”：DuckDB 默认每 122,880 行数据装成一个标准箱，箱外贴好标签写明最大/最小值（Zone Map）。查数据时发现范围不符，整箱直接跳过不拆封。',
    technicalDefinition:
      '列式存储中将表按固定行数（DuckDB 内部为 122,880 行，即 60 × 2,048 个向量）切分的水平分区单元；每个 RowGroup 内部独立按列存储并维护 Min/Max、HasNull 等 Zone Map 统计信息，同时作为并行扫描与压缩的最小调度粒度。',
    businessValue:
      '既保证了极高的列式压缩效率，又能让多核处理器同时并行处理不同的箱子。',
  },
  {
    id: 'mvcc',
    term: 'MVCC',
    fullName: 'Multi-Version Concurrency Control（多版本并发控制）',
    category: 'ops',
    categoryLabel: '云与运维',
    aliases: ['MVCC'],
    plainAnalogy:
      '拍照留存快照的机制：财务在 10:00 开始拉一张耗时 1 分钟的大报表，哪怕 10:00:30 前台又卖出了新商品，财务看到的依然是 10:00 整点那一瞬间的完整静止画面，不会前后对不上账。',
    technicalDefinition:
      '通过为数据行或存储块维护创建时间戳/事务版本号与删除向量（Delete Vector/Undo），使每个事务基于开始时刻的事务 ID 看到一致的快照隔离视图（Snapshot Isolation），从而实现“读不阻塞写、写不阻塞读”。',
    businessValue:
      '确保数据分析师查大表时不会阻塞前台写入，同时保证报表口径在时间点上绝对一致。',
  },
  {
    id: 'asofjoin',
    term: 'ASOF JOIN',
    fullName: 'As-Of Join（时间邻近非精确关联）',
    category: 'finance',
    categoryLabel: '金融与算法',
    aliases: ['ASOF JOIN', 'ASOF Join', 'ASOF'],
    plainAnalogy:
      '好比核对“某人 10:05:03 刷卡买咖啡时，当时汇率是多少”——汇率牌价只在整点或变动时更新（比如 10:04:58），两个时间不完全重合，ASOF JOIN 能自动帮你匹配“在此之前最近的一次有效记录”。',
    technicalDefinition:
      '针对时序序列的非等值不等式连接算子：在主键等值分区下，为左表每条记录的时间戳 `t_left` 匹配右表中满足 `t_right <= t_left`（或指定方向）且距离最近的唯一记录，底层通过排序合并扫描将复杂度从传统不等式 Join 的 O(N²) 降至 O(N log N)。',
    businessValue:
      '量化交易滑点分析、金融衍生品定价以及防止 AI 模型用到未来数据的核心利器。',
  },
  {
    id: 'pit',
    term: 'Point-in-Time Join',
    fullName: 'Point-in-Time Correctness（时间点防穿越关联）',
    category: 'finance',
    categoryLabel: '金融与算法',
    aliases: ['Point-in-Time', 'PIT'],
    plainAnalogy:
      '做历史风控模型训练时，绝对不能用“客户下个月违约的信息”来预测他“这个月该不该放款”。这种严格按历史当时当地可见信息去对齐样本的方法，就是时间点防穿越。',
    technicalDefinition:
      '特征工程与回测系统中保证因果时序一致性的连接范式：依据样本观测时间戳（`event_timestamp`）严格对齐特征生效时间戳（`feature_timestamp <= event_timestamp` 且在 TTL 窗口内），从工程上根除未来信息泄露（Data Leakage）。',
    businessValue:
      '保障金融风控与量化模型在回测阶段不会虚高、实盘上线不会失效的核心工程纪律。',
  },
  {
    id: 'scd2',
    term: 'SCD2',
    fullName: 'Slowly Changing Dimension Type 2（缓慢变化维 2 型历史拉链）',
    category: 'finance',
    categoryLabel: '金融与算法',
    aliases: ['SCD2', 'SCD Type 2'],
    plainAnalogy:
      '客户 VIP 等级今年 3 月从“银卡”升为“金卡”，不能直接把旧记录涂改覆盖掉，而是保留旧记录并标注“有效期 1–3 月”，同时新增一条“有效期 3 月至今为金卡”，完整留存历史轨迹。',
    technicalDefinition:
      '数据仓库维度建模标准模式，通过为每条实体记录附加 `valid_from`、`valid_to` 生效时间区间及 `is_current` 标志位，在属性发生变化时将旧版本闭链并追加新版本，从而支持任意历史时间切片的精确状态还原。',
    businessValue:
      '机构资产估值、合规审计和历史对账回溯的必备数据建模方式。',
  },
  {
    id: 'elt',
    term: 'ELT / ETL',
    fullName: 'Extract, Load, Transform（数据抽取、加载与清洗转换）',
    category: 'ops',
    categoryLabel: '云与运维',
    aliases: ['ELT', 'ETL'],
    plainAnalogy:
      '把各地采购来的带泥蔬菜（原始业务数据）运回中央厨房洗净切配，再做成标准半成品菜（分析表）供各部门取用。ETL 是先洗完再进仓库，ELT 是先进仓库再用强大计算引擎就地清洗。',
    technicalDefinition:
      '数据集成架构范式：ETL（Extract-Transform-Load）在独立中间件完成清洗后写入目标库；现代湖仓多采用 ELT，先将原始数据原样落盘至对象存储或数据湖，再依托 DuckDB/dbt 等高性能 SQL 引擎执行分层（ODS→DWD→ADS）转换。',
    businessValue:
      '企业数据团队大量日常工作都在做清洗转换，用 DuckDB 替代常驻分布式集群跑中小规模 ELT 可避免空转算力浪费。',
  },
  {
    id: 'wasm',
    term: 'DuckDB-Wasm / WebAssembly',
    fullName: 'WebAssembly（浏览器端高速沙箱运行技术）',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['DuckDB-Wasm', 'WebAssembly', 'WASM', 'Wasm'],
    plainAnalogy:
      '把原本必须装在服务器机房里的专业分析软件，浓缩成一个数 MB 级轻量插件直接塞进你的网页浏览器里，点开网页就能用你自己的电脑算力分析数据，数据不用上传服务器。',
    technicalDefinition:
      '基于 Emscripten 将 DuckDB C++ 引擎编译为 WebAssembly 字节码模块，在浏览器 Web Worker 沙箱线程中接近原生速度运行完整 SQL 引擎，并通过 HTTP Range Request 或 Origin Private File System（OPFS）直接读写本地及远程 Parquet 文件。',
    businessValue:
      '既能帮 SaaS 厂商节省海量后端服务器费用，又能满足金融、政企“敏感文件不出本地电脑”的安全要求。',
  },
  {
    id: 'hnsw',
    term: 'HNSW / 向量检索',
    fullName: 'Hierarchical Navigable Small World（高维向量近邻索引）',
    category: 'finance',
    categoryLabel: '金融与算法',
    aliases: ['HNSW'],
    plainAnalogy:
      '在大模型时代，AI 会把每段文字或图片变成一串数字坐标（向量）。HNSW 就像一张多层立体高速公路网，帮计算机从上千万段文字里瞬间找出“意思最相近”的那几段。',
    technicalDefinition:
      '基于分层可导航小世界图的近似最近邻（ANN）检索算法，通过构建多层稀疏跳跃图（上层长距离跳步、底层精细局部搜索），在对数级时间复杂度内计算高维向量间的余弦相似度或欧氏距离（DuckDB 通过 `vss` 扩展原生支持）。',
    businessValue:
      '配合 DuckDB 的 SQL 过滤能力，可在一个系统内同时搞定“按业务条件筛选 + AI 语义相似度搜索”。',
  },
  {
    id: 'tco',
    term: 'TCO',
    fullName: 'Total Cost of Ownership（总体拥有成本）',
    category: 'ops',
    categoryLabel: '云与运维',
    aliases: ['TCO'],
    plainAnalogy:
      '买车不能只看裸车价，还要算油钱、保养费、停车费和司机工资。IT 系统的 TCO 除了云主机租金，还包括集群空转浪费、运维工程师人力投入和软件授权费。',
    technicalDefinition:
      '覆盖技术方案全生命周期的综合经济学评估指标，包含云算力与存储资费（IaaS/PaaS）、分布式集群常驻闲置冗余成本、商业软件许可费以及数据研发与运维（SRE/DBA）的隐性人力投入总和。',
    businessValue:
      'DuckDB 虽然只是计算引擎，但因为零集群运维和按需运行，能把企业数据分析的综合 TCO 降下来。',
  },
  {
    id: 'ducklake',
    term: 'DuckLake 1.0',
    fullName: 'DuckLake（基于标准 SQL 数据库元数据的开放湖仓表格式）',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['DuckLake 1.0', 'DuckLake'],
    plainAnalogy:
      '传统的 Iceberg/Delta 用成堆的 JSON 小文件管数据目录，DuckLake 干脆把目录账本放进 PostgreSQL、SQLite 或 DuckDB 里，用标准事务数据库管元数据，数据本体依然存成对象存储上的 Parquet。',
    technicalDefinition:
      'DuckDB 生态推出的开放湖仓规范（1.5.2 稳定 1.0），将数据文件（Parquet）存储在对象存储中，而将表目录、事务快照、删除缓冲区、分桶与排序表元数据托管于支持 ACID 的轻量关系数据库中。',
    businessValue:
      '省去复杂的 Hive Metastore 或分布式元数据管理集群，显著简化轻量级湖仓与数据内联（Data Inlining）运维。',
  },
  {
    id: 'quack',
    term: 'Quack / CONNECT 协议',
    fullName: 'DuckDB Quack Client-Server Protocol & SQL CONNECT',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['quack_serve', 'CONNECT', 'Quack'],
    plainAnalogy:
      'DuckDB 原本像单机版 Office，文件都在本地跑；Quack 协议让它多了一扇“远程连接窗口”，既能做本地计算，也能通过 CONNECT 一句话连上远端服务器里的 DuckDB 或 PG/MySQL。',
    technicalDefinition:
      'v1.5.3 引入 `quack` 核心扩展与 HTTP 服务端协议雏形（`quack_serve`），并在 v2.0 正式演化为标准 `CONNECT` SQL 语句及 CLI `-serve`/`-connect` 模式，实现客户端与远端多库会话统一切换。',
    businessValue:
      '方便在本地命令行或开发工具中直接跨库联邦调度远端算力，平滑衔接单机探索与服务化协作。',
  },
  {
    id: 'zonemap',
    term: 'Zone Map（统计剪枝）',
    fullName: 'Zone Maps / Min-Max Pruning（区带极值索引）',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['Zone Maps', 'Zone Map'],
    plainAnalogy:
      '每箱货物外侧都贴了一张范围标签（比如“本箱日期：1月1日–1月31日”）。要找 11 月的订单时，扫一眼外箱标签不合适就整箱跳过，根本不用开箱翻找。',
    technicalDefinition:
      '列式存储引擎与 Parquet 文件在每个 Row Group（122,880 行）内部自动维护的轻量统计元数据（Min、Max、HasNull 等），查询编译优化器据此在物理扫描阶段下推过滤条件并跳过无关存储块。',
    businessValue:
      '不建重型 B+Tree 索引也能在按时间/主键局部有序的大表上实现极低 I/O 的快速范围过滤。',
  },
  {
    id: 'cdc',
    term: 'CDC（变更数据捕获）',
    fullName: 'Change Data Capture（实时增量变更数据捕获）',
    category: 'ops',
    categoryLabel: '云与运维',
    aliases: ['CDC'],
    plainAnalogy:
      '不用每天半夜把整家超市的商品重新盘点搬一遍，而是在收银台装一个实时记录仪，只把新增、修改或退货的那几笔变动同步传给后台分析库。',
    technicalDefinition:
      '通过解析事务数据库日志（如 MySQL Binlog、PostgreSQL 逻辑复制槽）持续捕获 INSERT/UPDATE/DELETE 行级变更流的技术架构，常用于向分析引擎或数据湖输出近实时增量数据。',
    businessValue:
      '大幅减少全量拉表对在线业务主库的带宽和 CPU 冲击，支撑分钟级甚至秒级报表更新。',
  },
  {
    id: 'deletebitmap',
    term: 'Delete Bitmap（删除位图）',
    fullName: 'Delete Bitmap / Tombstone（列存逻辑删除标记）',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['Delete Bitmap', 'Tombstone', '删除位图'],
    plainAnalogy:
      '书已经印刷装订好了（高压缩列存文件），改一个字把整本书重印太慢；于是拿一张透明胶片（位图）标出哪几行作废、在书末附上一页新内容，等凑够一批再集中重印合并。',
    technicalDefinition:
      '列式存储支持事务级 UPDATE/DELETE 的常见机制：在不可变或高压缩 Row Group 之外维护行号级别的逻辑删除位图（Tombstone），向量化扫描时过滤掉失效行号，再由后台 Compaction 异步物理合并回收空间。',
    businessValue:
      '让原本只适合只读批处理的列存引擎，也能在 HTAP 与湖仓 MERGE 场景下高效承接行级删改。',
  },
  {
    id: 'variant',
    term: 'VARIANT（半结构化类型）',
    fullName: 'Native VARIANT Data Type（原生半结构化列式类型）',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['VARIANT'],
    plainAnalogy:
      '以前存嵌套复杂的 JSON 日志，要么存成一大坨纯文本每次现拆费 CPU，要么硬拆成几百列频繁报错；VARIANT 就像智能收纳格，既保留灵活结构又能直接按列压缩提速。',
    technicalDefinition:
      'DuckDB v2.0 正式提供的一等公民半结构化数据类型，能够将动态嵌套的对象与数组拆解为紧凑列式编码存储与字典压缩，在兼容 Schema 灵活演化的同时维持高吞吐路径提取查询性能。',
    businessValue:
      '处理埋点日志、第三方 Webhook 与多变业务属性时，兼顾灵活建模与列式分析性能。',
  },
  {
    id: 'geometry',
    term: 'GEOMETRY（空间几何类型）',
    fullName: 'Core Built-in GEOMETRY & Spatial Join',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['GEOMETRY', 'SPATIAL_JOIN'],
    plainAnalogy:
      '把经纬度点位、配送电子围栏和行政区边界直接作为数据库自带的标准字段类型，计算“某辆车是否开进了禁行区”就像查金额大小一样一条 SQL 搞定。',
    technicalDefinition:
      'DuckDB v1.3 引入专用空间连接算子 `SPATIAL_JOIN` 后，v1.5 进一步将标准 `GEOMETRY` 类型内建至核心引擎，可直接与 Parquet 空间扩展及索引结合完成高效空间相交、包含与距离分析。',
    businessValue:
      '免除单独维护独立 GIS 空间库的成本，适用于物流轨迹、商圈分析与 IoT 地理围栏场景。',
  },
  {
    id: 'httprange',
    term: 'HTTP Range（字节范围拉取）',
    fullName: 'HTTP Range Request & HTTPFS Projection Pushdown',
    category: 'ops',
    categoryLabel: '云与运维',
    aliases: ['HTTP Range', 'HTTPFS'],
    plainAnalogy:
      '想看网盘里一份 10GB 文件的第 50 页目录，不用把整份 10GB 下载到本地，而是直接精确请求“只下载第 50MB 到 52MB 这一段字节”。',
    technicalDefinition:
      'DuckDB `httpfs` 扩展配合 Parquet 元数据实现的网络优化机制：先发起小字节请求读取文件末尾 Footer，再根据列裁剪与 Zone Map 过滤结果，通过 HTTP `Range: bytes=...` 仅拉取命中的 Row Group 列块。',
    businessValue:
      '让无状态容器与浏览器端 DuckDB-Wasm 直连云对象存储（S3/OSS）时，大幅节省公网流量费与等待时间。',
  },
  {
    id: 'compression',
    term: 'ALP / FSST（自适应列压缩）',
    fullName: 'Adaptive Lossless Floating-Point & Fast Symbol Table Compression',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['ALP', 'FSST', 'Bitpacking'],
    plainAnalogy:
      '针对不同长相的数据分别请专业打包员：浮点小数由 ALP 利用十进制与二进制特征执行严格无损打包（零精度丢失），重复字符串片段由 FSST 换成短词典代号，且拆包速度比常规通用压缩快得多。',
    technicalDefinition:
      'DuckDB 原生集成的轻量级列式专用压缩算法组合：ALP（SIGMOD 2024）针对 IEEE 754 浮点数实现严格无损（Lossless）高压缩与向量化直接解码；FSST（VLDB 2020）面向短字符串提供无需全块解压的局部随机访问与前缀过滤能力。',
    businessValue:
      '降低单机内存占用与磁盘体积，并在保留极高压缩比的同时不拖慢 CPU 扫描解压缩吞吐。',
  },
  {
    id: 'morsel',
    term: 'Morsel-Driven（并行调度）',
    fullName: 'Morsel-Driven Parallel Execution（工作窃取细粒度并行）',
    category: 'core',
    categoryLabel: '基础架构',
    aliases: ['Morsel-Driven', 'Morsel'],
    plainAnalogy:
      '好比工地搬砖不再提前死板分配“每人固定搬哪一排”，而是把砖拆成小推车（Morsel），哪位工人（CPU 核心）手头干完了就主动去领下一车，谁都不会闲等最慢的队友。',
    technicalDefinition:
      '源自 HyPer 数据库的多核并行执行架构：将查询流水线切分为固定规模的数据片（Morsel），由线程池中的工作线程动态窃取任务执行，并在本地 NUMA/L1 缓存内完成局部聚合，天然抵抗数据倾斜（Data Skew）。',
    businessValue:
      '即使遇到某个大客户订单特别多的“长尾倾斜”数据，也能充分吃满多核 CPU 而不被单核卡死。',
  },
  {
    id: 'adbc',
    term: 'ADBC（Arrow 数据库连接）',
    fullName: 'Arrow Database Connectivity（列式零拷贝数据库连接标准）',
    category: 'ops',
    categoryLabel: '云与运维',
    aliases: ['ADBC', 'adbc_scanner'],
    plainAnalogy:
      '传统数据库连接（ODBC/JDBC）每次都要把整张列式报表拆成一行行快递件再重新组装；ADBC 相当于开了一辆标准集装箱卡车，直接用 Apache Arrow 列式集装箱跨数据库免拆封转运。',
    technicalDefinition:
      'Apache Arrow 生态推出的现代数据库访问接口规范（DuckDB 通过 `adbc_scanner` 支持），直接以 Arrow RecordBatch 列式内存格式与驱动交互，大幅降低大规模分析结果集的行列转换与序列化开销（需目标库提供对应 ADBC 驱动）。',
    businessValue:
      '在支持 ADBC 的现代数据仓库间拉取千万行级数据集时，显著提升跨库联邦吞吐并节省客户端 CPU。',
  },
  {
    id: 'odbc',
    term: 'ODBC（开放数据库连接）',
    fullName: 'Open Database Connectivity（通用行式数据库访问标准）',
    category: 'ops',
    categoryLabel: '云与运维',
    aliases: ['ODBC', 'unixODBC'],
    plainAnalogy:
      '数据库世界的“万能转接头”：无论对方是华为 GaussDB、达梦还是老牌商业库，只要装上厂商提供的标准驱动，就能用统一方式连上读数；但数据是按行一条条运过来的，拉大表会偏慢。',
    technicalDefinition:
      '微软与行业确立的传统 C 语言通用数据库接口（Linux/macOS 需依赖 `unixODBC` 驱动管理器）。DuckDB 可借助 ODBC 扩展连接缺少原生适配器的商业/信创数据库，但行式逐批拉取与类型映射转换成本高于原生扫描或 ADBC。',
    businessValue:
      '可作为连通信创或历史商业数据库的兜底桥梁，但不建议直接用于 TB 级大表全量高频扫描。',
  },
  {
    id: 'wal',
    term: 'WAL / Checkpoint（预写日志与检查点）',
    fullName: 'Write-Ahead Log & Checkpoint Threshold（事务持久化日志与落盘阈值）',
    category: 'storage',
    categoryLabel: '存储与湖仓',
    aliases: ['WAL', 'checkpoint_threshold'],
    plainAnalogy:
      '就像门店收银员先快速记一笔流水账（WAL），等账本攒到一定页数（checkpoint_threshold，默认 16MB）再统一抄进总账本（Checkpoint）。如果每卖一瓶水都逼着重新整理整本总账，收银速度就会卡死。',
    technicalDefinition:
      'DuckDB 保障事务持久性（ACID）的日志机制：所有增删改操作先顺序追加至 `.wal` 文件；当日志体积达到 `checkpoint_threshold`（默认 16 MB）或显式执行 `CHECKPOINT` 时，引擎将其合并压缩写入主库 Row Group 并截断 WAL。',
    businessValue:
      '理解批写入（`COPY`/大事务）与单行高频写入的性能鸿沟：批量导入调高 `checkpoint_threshold` 可避免频繁落盘阻塞。',
  },
  {
    id: 'roaringbitmap',
    term: 'RoaringBitmap（高效位图圈人）',
    fullName: 'RoaringBitmap（压缩位图集合数据结构）',
    category: 'finance',
    categoryLabel: '金融与算法',
    aliases: ['RoaringBitmap'],
    plainAnalogy:
      '给几千万用户每人编一个座位号，谁满足“买过粮油”就在对应座位亮灯；计算“买过粮油且近 7 天活跃但没领券”的人数，不用挨个比对明细，只要把几张灯牌按位一叠就能毫秒级出结果。',
    technicalDefinition:
      '一种混合采用 Array、Bitmap 与 Run-Length 编码的高压缩比 32/64 位整数集合结构，针对高基数 ID 集合的交（AND）、并（OR）、差（ANDNOT）及基数去重（COUNT DISTINCT）提供亚秒级向量化位运算。',
    businessValue:
      '广泛应用于零售快消、精准营销与用户画像标签体系的千万级人群实时筛选与圈选，避免多表大 JOIN 拖垮数据库。',
  },
  {
    id: 'dbstack',
    term: 'DBStack（专有云数据库底座）',
    fullName: 'Alibaba Cloud DBStack（阿里云专有云一站式数据库平台）',
    category: 'ops',
    categoryLabel: '云与运维',
    aliases: ['DBStack'],
    plainAnalogy:
      '把公有云上的整套云原生数据库“打包搬进企业自家机房”：既保留了共享存储、弹性扩缩容和统一控制台，又满足政企数据不出本地合规机房的要求。',
    technicalDefinition:
      '阿里云面向政企私有化及混合云场景推出的企业级数据库管控与存储计算分离底座，可将 PolarDB（PG/MySQL/分布式）与配套管控面部署至客户本地专有云；具体内嵌 DuckDB 列存、冷分区 OSS 归档能力依赖所采购 DBStack 版本及本地对象存储配套。',
    businessValue:
      '私有化部署评估时须核验 DBStack 发行版与公有云特性的版本对齐度及底层专有云 OSS 硬件条件。',
  },
];
