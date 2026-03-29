# 三国搜打撤 Demo

一个基于 `TypeScript + Next.js + NestJS` 的网页端三国背景策略搜打撤 Demo 仓库。

## Workspace

- `apps/web`: 前端演示客户端
- `apps/server`: 后端权威状态服务
- `packages/shared`: 共享领域模型、协议与规则
- `packages/content`: 配置化内容数据
- `packages/combat-sdk`: 战斗接口与 mock 适配器
- `packages/ui`: 通用 UI 与设计 token
- `packages/test-utils`: 测试夹具

## Status

当前仓库已包含：

- monorepo 基础配置
- 核心共享类型与内容配置
- Demo 级服务端状态机骨架
- Demo 级前端页面与组件
- 战斗模块占位接口
- 独立策划文档与技术架构文档
- 文档与测试样例

## Key Docs

- `docs/product/game-design.md`
- `docs/architecture/technical-architecture.md`
- `docs/architecture/agent-handoff.md`
- `docs/api/protocol.md`

## Next

1. 安装 Node.js 22+ 与 pnpm。
2. 执行 `pnpm install`。
3. 使用 `pnpm dev` 同时启动前后端。
