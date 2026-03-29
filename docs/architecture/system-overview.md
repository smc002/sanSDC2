# System Overview

## 目标

本项目用于实现三国题材网页端多人搜打撤 Demo，优先打通“局外备战 -> 局内探索 -> 遭遇 -> 掠夺 -> 撤离/死亡 -> 局外结算”闭环。

## 架构原则

- 服务端权威：所有局内状态变更以服务端为准
- 配置驱动：武将、兵书、道具、地图、掉落表存于内容包
- 房间内存态：Demo 期房间运行态保存在单进程内存
- 协议共享：前后端通过 `@sdc/shared` 共用 schema 和事件定义
- 战斗解耦：通过 `@sdc/combat-sdk` 接入 `CombatAdapter`

## 目录职责

- `apps/web`: Next.js 应用，负责局外与局内 UI、Socket 命令发送和状态展示
- `apps/server`: NestJS 服务，负责认证、房间管理、模拟推进、战斗接线与结算
- `packages/shared`: 共享类型、协议 schema、纯规则函数
- `packages/content`: Demo 数据和数值配置
- `packages/combat-sdk`: 战斗输入输出约定和 mock 结果生成

## 核心状态

- `ProfileState`: 玩家局外金币与兵书拥有情况
- `MatchState`: 房间状态、城池状态、玩家运行态、遭遇态、事件流
- `PlayerRuntimeState`: 位置、行动、血量、蹲守、逃跑次数、编队、背包
- `CityState`: 邻接关系、资源池、危险度、黑市/撤离点标记

## Demo 范围

- 支持游客登录
- 支持兵书入局费用预览和提交
- 支持固定地图、多人房间、基础同步与重连
- 支持移动、搜索、蹲守、黑市、将星、撤离
- 支持 mock 战斗、逃离、掠夺、死亡与结算
