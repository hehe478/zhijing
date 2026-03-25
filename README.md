# Zhijing

一个面向中国 AI 可见性场景的最小 demo。

当前版本的目标很明确：
- 用 `Tongyi API` 跑一组中文 prompt
- 分析品牌 `飞书` 在回答里的提及情况
- 把最近一次 batch 的成功/失败结果显示在网页上

当前默认主线是 `API provider`，不是网页自动化。
`Doubao Web` 仍然保留，但只是 `experimental UI provider`。

## Current Scope

当前 demo 已完成这些能力：

- `providers/api/*` 和 `providers/ui/*` 的双轨 provider 架构
- 默认 `tongyi-api` provider
- Tongyi live 真实请求
- SQLite 落库
- 最近一次 batch 结果展示
- 品牌提及、首提、竞品识别

当前 demo 不做这些事：

- 多用户系统
- Prompt 管理后台
- 导出报表
- 多 provider UI 切换
- 完整 GEO 仪表盘

## Demo Flow

当前默认追踪：

- 品牌：`飞书`
- 竞品：`钉钉`、`企业微信`
- 演示 prompt 数：`4`

当前页面会展示：

- 品牌提及率
- 首提率
- 最近一次 batch 的 `saved / failed / total`
- 每条 prompt 的 success/failed 状态
- 最近运行记录表

## Tech Stack

- Next.js App Router
- TypeScript
- SQLite via `better-sqlite3`
- Vitest
- Playwright

## Local Setup

安装依赖：

```bash
npm install
```

复制环境变量模板并填写本地值：

```bash
cp .env.example .env.local
```

至少需要确认这些值：

```env
PRIMARY_PROVIDER=tongyi-api
TONGYI_EXECUTION_MODE=live
DASHSCOPE_API_KEY=your-real-key
TONGYI_MODEL=qwen-plus
DASHSCOPE_API_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions
TONGYI_REQUEST_TIMEOUT_MS=60000
```

本地启动：

```bash
npm run dev
```

打开浏览器访问：

```text
http://localhost:3000
```

如果 3000 端口已占用，Next.js 会自动切到其他端口。

## Scripts

```bash
npm run dev
npm run build
npm test
```

Doubao experimental auth helper:

```bash
npm run auth:doubao
```

## Timeout Policy

当前 Tongyi live 的默认 timeout 是 `60000ms`。

这是一个**总请求 deadline**，不是空闲超时。
也就是说：

- 请求发出后开始计时
- 如果在 `60000ms` 内没有拿到完整响应，就会主动中断
- 这样可以防止永远挂起，但又比过去的 `30000ms` 更适合当前真实延迟分布

之所以提高到 `60000ms`，是因为当前真实环境下单条 Tongyi live 请求可能在二十多秒完成，`30000ms` 太贴边，容易把本来会成功的慢请求误判成失败。

## Current Status

当前 demo 已经能稳定完成：

- `Tongyi live` 完整 batch 运行
- 最近一次 batch 成功/失败结果首页展示

最近一次验证结论：

- 4 条 demo prompt
- `savedRuns = 4`
- `failedRuns = 0`

更详细的当前状态见：

- [docs/demo-status.md](./docs/demo-status.md)
- [docs/doubao-runner.md](./docs/doubao-runner.md)

## Limitations

- Tongyi live 仍然偏慢，完整 batch 更适合作为 demo 而不是高频实时交互
- 首页还偏工程化，不是最终产品界面
- 历史 batch 目前没有单独的筛选页
- Doubao provider 还是 experimental

## Roadmap

在当前 demo 之后，更合理的下一步通常是：

1. 完善 README 和项目说明
2. 整理 GitHub 首屏展示
3. 再决定是否继续做 Kimi provider、导出能力或 batch 历史页
