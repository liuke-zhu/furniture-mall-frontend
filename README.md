# furniture-mall-frontend

> 家具商城前端 — Vue 3 商城界面（登录、首页、购物车、订单、管理后台），配套 [furniture-mall-backend](https://github.com/liuke-zhu/furniture-mall-backend) 使用。

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

## 前置要求

| 工具 | 版本 |
|------|------|
| Node.js | 20+ |
| npm | 10+ |
| 后端 | 先启动 [furniture-mall-backend](https://github.com/liuke-zhu/furniture-mall-backend) |

> **安全提示**：默认密码 `123456` 仅供本地学习，禁止用于生产环境。

## 快速启动（和作者一样）

```bash
# 1. 克隆两个项目到同一目录
git clone https://github.com/liuke-zhu/furniture-mall-backend.git
git clone https://github.com/liuke-zhu/furniture-mall-frontend.git

# 2. 启动后端（另开一个终端）
cd furniture-mall-backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run

# 3. 启动前端
cd ../furniture-mall-frontend
npm install
npm run dev
```

浏览器打开 **http://localhost:5173/login**

| 角色 | 账号 | 密码 |
|------|------|------|
| 普通用户 | test | 123456 |
| 管理员 | admin | 123456 |

## 图片不显示？

商品图由**后端**提供（`/uploads/` 路径）。后端启动时会自动从 `demo-images/` 复制演示图到 `uploads/`。

若仍看不到图片：
1. 确认后端在 http://localhost:8080 正常运行
2. 浏览器访问 http://localhost:8080/uploads/banner_1.jpg 应能看到图片
3. 按 `Ctrl+F5` 强制刷新页面

## 技术栈

Vue 3 · TypeScript · Vite · Vue Router · Pinia · Element Plus · Axios

## 功能

**用户端**：登录/注册、首页 Banner、商品浏览、购物车、下单、Mock 支付、地址、收藏

**管理后台**（`/admin`，admin 登录后自动进入）：仪表盘、商品/分类/订单/用户/Banner 管理

## Docker 部署

需与后端 docker-compose 配合，或使用后端仓库的 `docker compose --profile full up -d` 一键启动前后端。

```bash
docker build -t furniture-mall-frontend .
docker run -p 80:80 furniture-mall-frontend
```

## 开发说明

- Vite 代理 `/api` 和 `/uploads` 到 `http://localhost:8080`
- 登录态保存在 `localStorage`
- 支付为 Mock 模式，对接后端 `PUT /api/order/pay/{orderNo}`

## 开源协议

[Apache License 2.0](LICENSE)
