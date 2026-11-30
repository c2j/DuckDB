# DuckDB 企业级应用研究报告

面向企业架构师、数据工程团队与金融科技研发团队的交互式深度研究报告（基于 **DuckDB 1.5.5** 企业评估基线，并涵盖 v1.5.6 / v2.0 LTS / v2.1 演进脉络与 MIT / DuckDB Foundation 治理结构）。

## 核心内容模块

- **主报告视图（`/`）**：进程内向量化与 ALP/FSST 存储引擎图解、示意性跨引擎负载对比与连续 TCO 估算器、五大行业落地场景、生产配置与并发治理清单、企业连通性矩阵、附加技术专题及版本路线图。
- **金融案例专页（`/?view=finance`）**：对账（SwiftLake 幂等批流）、量化 Tick `ASOF JOIN`（含微秒去重与报价新鲜度 TTL）、风控实时特征库（FinQore / ATM.com）与国内云数据库生态（RDS DuckDB AliSQL/PolarDB、`pg_duckdb`）。
- **交互工具**：正文双语术语弹窗解释与可检索术语表、企业架构契合度交互评估器、单源 Markdown 执行简报导出器。

## 证据分级方法论（Tier A – D）

报告中所有具名机构与架构模式均标注证据等级与核验日期：
- **Tier A · 官方文档/代码可核实**：来自官方仓库源码、官方文档或可公开访问的官方发行说明。
- **Tier B · 厂商/会议自报（非独立审计）**：来自厂商案例文章或行业会议议程，未附独立第三方审计细节。
- **Tier C · 二手技术文章转述**：来自技术社区、演讲整理或官方 Library 收录的工程分享。
- **Tier D · 生态能力示范模式**：官方文档或开源工具展示的标准架构模式，不代表具名机构的背书。

> 第 3 章跨引擎对比与连续 TCO 估算器均为“示意性架构趋势模拟（Illustrative Model）”，非独立硬件实测日志；正式选型前请使用企业自有脱敏数据集开展 PoC 验证。

## 本地开发与构建

```bash
# 安装依赖
npm install

# 启动本地开发服务器（默认端口 3000）
npm run dev

# 严格 TypeScript 类型检查
npm run lint

# 构建生产静态产物（输出至 dist/）
npm run build

# 构建单文件便携 HTML（内联全部 JS/CSS，按 Chrome 108 目标编译并经 Lightning CSS 降级 oklch()，支持旧内核与离线双击打开）
# 输出至 dist/duckdb-enterprise-research-report-portable.html
npm run build:portable

# 清理构建产物
npm run clean
```

## 安全与部署说明

- `vite.config.ts` 中为兼容预览环境代理设置了 `server.allowedHosts: true`；若在企业自建服务器或内网环境运行 `npm run dev` / `vite preview`，建议将其收紧为明确的允许域名白名单。
- 本项目为纯静态前端应用，不包含运行时外部 API 密钥或服务端数据库。
