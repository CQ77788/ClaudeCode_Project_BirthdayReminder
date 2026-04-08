# 生日提醒应用

一个简洁的生日管理网页应用，支持生日信息管理和企业微信提醒推送。

## 功能特性

- 用户注册/登录
- 生日信息增删改查
- 支持公历/农历生日
- 按关系分类（家人、朋友、同事、其他）
- 企业微信机器人推送提醒
- 每天早上9点自动提醒当天和明天的生日

## 技术栈

- 前端：Vue 3 + Vite + Element Plus
- 后端：Node.js + Express
- 数据库：SQLite（使用 PM2 + 数据目录持久化）
- 推送：企业微信机器人 Webhook

## 本地开发

```bash
# 安装后端依赖
cd server && npm install

# 安装前端依赖
cd ../client && npm install

# 启动后端
cd server && npm run dev

# 启动前端（新终端）
cd client && npm run dev
```

访问 http://localhost:5173

## MacBook 部署

详细部署指南请查看 [DEPLOY.md](./DEPLOY.md)

### 快速部署

```bash
# 1. 安装依赖
cd server && npm install
cd ../client && npm install && npm run build

# 2. 配置环境变量
cd server
echo "PORT=3000" > .env
echo "NODE_ENV=production" >> .env
echo "JWT_SECRET=随机字符串" >> .env
echo "DATA_DIR=~/birthday-reminder/data" >> .env

# 3. 创建数据目录
mkdir -p ~/birthday-reminder/data

# 4. 启动后端
pm2 start src/app.js --name birthday-api

# 5. 用 Nginx 反向代理（或直接用 http://localhost:3000）
```

---

## 项目结构

```
birthday-reminder/
├── client/                 # 前端项目 (Vue 3)
│   ├── src/
│   │   ├── views/         # 页面组件
│   │   ├── api/           # API 接口
│   │   ├── router/        # 路由配置
│   │   └── store/         # 状态管理
│   └── package.json
├── server/                 # 后端项目 (Node.js)
│   ├── src/
│   │   ├── routes/        # API 路由
│   │   ├── models/        # 数据模型
│   │   ├── middleware/    # 中间件
│   │   └── services/      # 业务服务
│   └── package.json
├── data/                   # SQLite 数据目录（部署时持久化）
├── DEPLOY.md              # 阿里云部署指南
└── README.md
```
