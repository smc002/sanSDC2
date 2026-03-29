# Ops Notes

当前服务端默认使用 `DemoRepository` 作为内存态存储，不依赖数据库即可跑通 Demo。

## 后续切换 PostgreSQL

1. 启动 `docker compose -f ops/docker-compose.yml up -d`
2. 将 `apps/server/src/infra/db` 从内存仓库替换为 ORM 实现
3. 把 `ProfileState` 持久化到数据库，房间运行态仍可保留在内存或 Redis
