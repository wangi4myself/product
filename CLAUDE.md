# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 常用命令

```bash
# 开发
npm run start:dev       # 热重载开发模式

# 构建与生产
npm run build           # 编译 TypeScript
npm run start:prod      # 运行编译产物

# 代码质量
npm run lint            # ESLint 检查并自动修复
npm run format          # Prettier 格式化

# 测试
npm test                # 运行所有单元测试
npm run test:watch      # 监听模式
npm run test:cov        # 生成覆盖率报告
npm run test:e2e        # e2e 测试

# 部署
docker-compose up       # Docker 启动（生产）
pm2 start ecosystem.config.js  # PM2 启动（需先 npm run build）
```

## 环境配置

环境变量文件位于 `src/` 目录下：
- `src/.env` — 开发环境
- `src/.env.prod` — 生产环境（`NODE_ENV=production` 时自动使用）

必须配置的变量：
```
nest_server_port=3200
mysql_server_host / port / username / password / database
jwt_secret
jwt_access_token_expires_time   # 如 30m、7d
wx_appid                        # 微信小程序 AppID
wx_secret                       # 微信小程序 Secret
```

数据库 `synchronize: false`，需手动建表，不会自动同步 schema。

## 项目架构

**技术栈：** NestJS 11 + TypeORM 0.3 + MySQL (mysql2) + JWT + Swagger

**API 文档：** 启动后访问 `http://localhost:3200/api-docs`
**健康检查：** `GET /health`

### 全局机制

所有路由默认需要 Bearer JWT 鉴权。绕过规则：
- `@Public()` — 跳过 JWT 验证（用于登录、微信登录等公开接口）
- `@Roles('admin')` — 要求 JWT payload 中 `role === 'admin'`（PC 后台接口）
- 无装饰器 — 任何有效 JWT 均可访问

**JWT payload 结构：**
- 管理员（PC 后台登录）：`{ userId, username, role: 'admin' }`
- 客户（微信小程序）：`{ userId, openid, role: 'customer' }`

**统一响应格式**（`FormatResponseInterceptor` 全局注入）：
```json
{ "statusCode": 0, "message": "success", "data": {} }
```
业务错误抛出 `FrontException` 返回 `{ "statusCode": -1, "message": "..." }`，HTTP 异常正常抛出由 NestJS 处理。

**获取当前用户：** 在 controller 中使用 `@CurrentUser()` 参数装饰器（注意不是 `@User()`）。

### 业务模块

| 模块 | 路径前缀 | 说明 |
|------|----------|------|
| 用户（管理员）| `/user` | PC 后台登录，使用 `users` 表 + MD5 密码 |
| 客户 | `/customer` | 微信小程序注册申请 + 管理员审核 |
| 品类 | `/category` | 商品一级分类 CRUD |
| 商品 | `/product` | 二级商品（含单位、单价），软删除 |
| 销售订单 | `/order` | 小程序下单 + 管理员管理 + 打印数据 |
| 装车单 | `/loading-list` | 从订单自由勾选组成装车单，支持合并打印 |
| 销售记录 | `/sales-record` | 跨表联查（订单+明细+客户+商品），分页搜索 |

### 数据模型关系

```
categories ←── products ←── order_items ──→ orders ──→ customers
                                                ↑
                              loading_list_orders
                                    ↑
                              loading_lists
```

`order_items` 存储商品快照（`productName`、`unit`、`unitPrice`），下单后修改商品不影响历史记录。

### 新增模块规范

参考 `src/example/` 作为模板（已配置 `"generateOptions": { "spec": false }` 不自动生成测试文件）。

标准目录结构：
```
src/<module-name>/
├── entities/<name>.entity.ts   # TypeORM 实体，文件名须含 .entity 后缀
├── dto/                        # 请求参数校验（class-validator）
├── <name>.controller.ts        # @ApiTags + @ApiOperation 标注 Swagger
├── <name>.service.ts
└── <name>.module.ts            # 在 app.module.ts 的 imports 中注册
```

**TypeORM nullable 列注意事项：** entity 字段类型应为 `string`（不要写 `string | null`），可空性通过 `@Column({ nullable: true })` 控制，否则 TypeScript 反射会将联合类型推断为 `Object` 导致 MySQL 报错。
