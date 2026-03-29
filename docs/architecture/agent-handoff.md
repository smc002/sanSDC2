# Agent 协作交接说明

## 推荐分工

- Agent A：`packages/shared` 与 `packages/content`
- Agent B：`apps/server` 核心状态与网关
- Agent C：`apps/web` 交互和界面
- Agent D：`packages/combat-sdk` 与后续正式战斗模块

## 协作边界

- 新增玩法规则时，先更新 `@sdc/shared` 类型与协议
- 新增策划数据时，先落 `@sdc/content`
- 前后端不要复制协议字面量，统一引用共享包
- 战斗模块只消费协议，不直接依赖地图、搜索、黑市实现

## 必看文件

- `docs/product/game-design.md`
- `docs/architecture/technical-architecture.md`
- `docs/api/protocol.md`
- `packages/shared/src/domain.ts`
- `packages/shared/src/protocol.ts`
