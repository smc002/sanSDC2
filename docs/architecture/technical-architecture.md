# 技术架构文档

## 技术选型

- Monorepo：`pnpm workspace + turborepo`
- 前端：`Next.js + React + TypeScript`
- 后端：`NestJS + TypeScript`
- 实时层：`Socket.IO`
- 共享协议：`zod + @sdc/shared`
- 内容配置：`@sdc/content`
- 战斗接口：`@sdc/combat-sdk`

## 目录职责

- `apps/web`
  局外安全屋、地图主界面、编队背包、遭遇浮层与结算 UI
- `apps/server`
  权威房间态、HTTP API、Socket 命令、搜索/移动/遭遇/撤离规则
- `packages/shared`
  共享领域模型、指令协议、纯规则函数
- `packages/content`
  武将、兵书、道具、地图、价格曲线等静态配置
- `packages/combat-sdk`
  `CombatRequest`、`CombatResult`、`MockCombatAdapter`

## 后端分层

- `Controller`
  暴露 HTTP API
- `Gateway`
  接收实时命令，广播快照和 delta
- `RoomService`
  统一编排局内命令处理，是服务端权威入口
- `SimulationService`
  负责 tick 推进、搜索读条、移动落点、Boss 巡逻
- `Squad/Inventory/Economy/Encounter/Extraction`
  分别负责单一领域规则
- `DemoRepository`
  Demo 阶段内存存储，替代正式数据库

## 核心状态模型

- `ProfileState`
  局外玩家金币、兵书拥有、已选兵书
- `MatchState`
  房间、城池、玩家、遭遇、事件流
- `PlayerRuntimeState`
  玩家局内位置、血量、编队、背包、行动状态
- `EncounterState`
  遭遇预警、战斗结果、待掠夺状态

## 通信方式

### HTTP

- 适合局外静态数据与入局流程
- 例如：游客登录、档案查询、兵书预览、加入房间

### WebSocket

- 适合局内高频命令与状态同步
- 例如：移动、搜索、蹲守、将星、掠夺、撤离

## 扩展建议

- 若后续需要多房间扩展，可将 `DemoRepository` 替换为 Redis + PostgreSQL
- 若战斗模块独立部署，可让 `CombatService` 改为 RPC/HTTP 调用
- 若要支持回放，可将 `MatchEvent` 持久化并引入事件回放器
