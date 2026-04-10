# LocalLife 本地生活服务平台 - 前端

<div align="center">

[![Vue](https://img.shields.io/badge/Vue-3.4-green.svg)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0-brightgreen.svg)](https://vitejs.dev/)
[![Element Plus](https://img.shields.io/badge/Element%20Plus-2.5-blue.svg)](https://element-plus.org/)
[![Pinia](https://img.shields.io/badge/Pinia-2.1-yellow.svg)](https://pinia.vuejs.org/)
[![Axios](https://img.shields.io/badge/Axios-1.6-red.svg)](https://axios-http.com/)

</div>

## 项目简介

LocalLife 前端是基于 Vue 3 + Vite 构建的本地生活服务平台前端应用，采用前后端分离架构，与 [LocalLife 后端](https://github.com/sysu-2627/locallife-main) 配合使用。

## 技术栈

| 技术 | 说明 |
|------|------|
| Vue 3.4 | 前端核心框架（Composition API） |
| Vite 5 | 构建工具与开发服务器 |
| Vue Router 4 | 路由管理 |
| Pinia 2.1 | 状态管理 |
| Axios 1.6 | HTTP 客户端 |
| Element Plus 2.5 | UI 组件库 |
| Sass | 样式预处理 |

## 功能模块

### 用户模块
- 用户登录、注册
- 个人中心
- 每日签到

### 店铺模块
- 店铺列表浏览
- 店铺详情查看
- 店铺搜索、分类筛选

### 优惠券模块
- 优惠券列表展示
- 秒杀抢购倒计时
- 优惠券领取与核销

### 博客社区
- 博客发布与编辑
- 点赞、评论互动
- 关注用户博客

## 项目结构

```
locallife-frontend/
├── src/
│   ├── api/                    # API 接口封装
│   │   ├── user.js             # 用户相关 API
│   │   ├── shop.js             # 店铺相关 API
│   │   ├── shopType.js         # 店铺类型 API
│   │   ├── voucher.js          # 优惠券 API
│   │   ├── voucherOrder.js     # 优惠券订单 API
│   │   ├── blog.js             # 博客 API
│   │   ├── follow.js           # 关注 API
│   │   └── upload.js           # 文件上传 API
│   ├── assets/
│   │   └── style/              # 公共样式
│   ├── components/             # 公共组件
│   ├── layouts/
│   │   └── MainLayout.vue      # 主布局组件
│   ├── router/
│   │   └── index.js            # 路由配置
│   ├── stores/
│   │   └── user.js             # 用户状态管理
│   ├── utils/
│   │   ├── request.js          # Axios 封装
│   │   └── index.js            # 工具函数
│   ├── views/                  # 页面组件
│   │   ├── user/               # 用户相关页面
│   │   ├── shop/               # 店铺相关页面
│   │   ├── voucher/           # 优惠券页面
│   │   └── blog/               # 博客页面
│   ├── App.vue                 # 根组件
│   └── main.js                 # 入口文件
├── index.html                  # HTML 模板
├── package.json                # 项目配置
├── vite.config.js              # Vite 配置
└── README.md                   # 项目说明
```

## 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 7.0.0 或 yarn >= 1.22.0

### 安装依赖

```bash
npm install
# 或
yarn install
```

### 开发

```bash
# 启动开发服务器（默认端口 3000）
npm run dev

# 访问 http://localhost:3000
```

### 构建

```bash
# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## API 配置

前端默认代理后端地址为 `http://localhost:8080`，可在 `vite.config.js` 中修改代理配置。

```javascript
// vite.config.js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true
    }
  }
}
```

## 开发规范

- 使用 Vue 3 Composition API
- 使用 `<script setup>` 语法
- 遵循 Vue 3 官方风格指南
- 使用 Element Plus 组件库
- 样式使用 Scss 预处理器

## 相关项目

- [LocalLife 后端](https://github.com/sysu-2627/locallife-main) - Spring Boot + MyBatis-Plus

## 许可证

本项目仅供学习交流使用。
