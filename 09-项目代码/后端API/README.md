# 英语单词记录卡后端API

## 项目简介
英语单词记录卡后端API，提供用户认证、单词管理、对战系统和积分系统的核心功能。

## 技术栈
- Node.js
- Express
- Sequelize
- SQLite
- Redis
- Docker

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 同步数据库
```bash
node config/sync.js
```

### 3. 启动开发服务器
```bash
npm run dev
```

### 4. 运行测试
```bash
npm test
```

## 部署

### 使用Docker Compose
```bash
docker-compose up -d
```

### 环境变量
- `PORT`: 服务器端口，默认3000
- `DB_TYPE`: 数据库类型，默认sqlite
- `REDIS_URL`: Redis连接URL，默认redis://localhost:6379
- `JWT_SECRET`: JWT密钥

## API文档

### 认证API
- `POST /api/auth/register`: 注册新用户
- `POST /api/auth/login`: 用户登录
- `GET /api/auth/me`: 获取当前用户信息

### 单词API
- `GET /api/words`: 获取所有单词
- `GET /api/words/:id`: 获取单个单词
- `POST /api/words`: 创建新单词
- `PUT /api/words/:id`: 更新单词
- `DELETE /api/words/:id`: 删除单词
- `GET /api/words/category/:category`: 按分类获取单词

### 对战API
- `POST /api/battle`: 创建对战
- `GET /api/battle`: 获取对战列表
- `GET /api/battle/:id`: 获取单个对战
- `PUT /api/battle/:id`: 更新对战结果
- `GET /api/battle/user/:userId`: 获取用户的对战记录

### 积分API
- `POST /api/score`: 记录积分
- `GET /api/score/user/:userId`: 获取用户积分记录
- `GET /api/score/user/:userId/total`: 获取用户总积分

## 项目结构
```
backend/
├── config/
│   ├── database.js    # 数据库配置
│   ├── redis.js       # Redis配置
│   └── sync.js        # 数据库同步
├── models/
│   ├── User.js        # 用户模型
│   ├── Word.js        # 单词模型
│   ├── Battle.js      # 对战模型
│   └── Score.js       # 积分模型
├── routes/
│   ├── auth.js        # 认证路由
│   ├── words.js       # 单词路由
│   ├── battle.js      # 对战路由
│   └── score.js       # 积分路由
├── test/
│   ├── auth.test.js   # 认证测试
│   └── words.test.js  # 单词测试
├── app.js             # 主应用文件
├── package.json       # 项目配置
├── Dockerfile         # Docker构建文件
└── docker-compose.yml # Docker Compose配置
```
