# Demo Status

## What Is Working

当前 demo 主线已经完成：

- `Tongyi API` 作为默认 provider
- live 模式真实请求
- 4 条中文 demo prompts
- 最近一次 batch 摘要展示
- 每条 prompt 的 success/failed 状态展示
- SQLite 持久化

## Current Execution Model

- `/api/run` 目前仍是同步执行
- 但 batch 内部已经做了受控并发
- 当前并发值为 `2`

这个选择的原因：

- 对 demo 阶段足够简单
- 不需要额外的任务队列和轮询接口
- 在 4 条 prompt 的规模下，真实体验已经可接受

## Latest Stable Demo Shape

- 主 provider：`tongyi-api`
- 执行模式：`live`
- demo prompt 数：`4`
- 默认总超时：`60000ms`

## Known Limits

- 更大的 prompt 集仍然会显著拉长总时长
- 当前 UI 主要偏向验证和演示，不是最终产品设计
- 结果分析仍然是规则型提取，不是复杂的语义评估系统

## Not In Scope For This Demo

- 多 provider UI 切换
- 完整 prompt 管理后台
- 用户系统
- 报表导出
- 任务队列化批处理
