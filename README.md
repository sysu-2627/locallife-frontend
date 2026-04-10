# LocalLife 本地生活服务平台 - 前端

<div align="center">

[![Vue](https://img.shields.io/badge/Vue-3.4-green.svg)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0-brightgreen.svg)](https://vitejs.dev/)
[![Element Plus](https://img.shields.io/badge/Element%20Plus-2.5-blue.svg)](https://element-plus.org/)
[![Pinia](https://img.shields.io/badge/Pinia-2.1-yellow.svg)](https://pinia.vuejs.org/)

</div>

## 项目简介

Vue 3 + Element Plus 构建的本地生活服务平台前端，采用前后端分离架构，与后端配合实现完整的本地生活服务功能。

## 技术栈

| 技术 | 说明 |
|------|------|
| Vue 3.4 | 前端框架（Composition API + `<script setup>`） |
| Vite 5 | 构建工具与开发服务器 |
| Vue Router 4 | 路由管理 |
| Pinia 2.1 | 状态管理 |
| Axios 1.6 | HTTP 客户端 |
| Element Plus 2.5 | UI 组件库 |

## 功能模块

### 用户模块
- 用户登录、注册
- 个人中心
- 每日签到

### 店铺模块
- 店铺列表浏览
- 店铺详情查看
- 店铺评论与 AI 摘要展示

### 优惠券模块
- 优惠券列表展示
- 秒杀抢购（含倒计时）
- 优惠券领取与核销

### 博客社区
- 博客列表与详情
- 博客发布与编辑
- 点赞、评论互动

### 关注功能
- 关注/取消关注用户
- 共同关注展示

### 后台管理
- 管理员登录
- 数据看板
- 用户/店铺/优惠券/博客/评论管理

## 项目结构

```
src/
├── api/                    # API 接口封装
│   ├── user.js            # 用户接口
│   ├── shop.js            # 店铺接口
│   ├── voucher.js         # 优惠券接口
│   ├── blog.js            # 博客接口
│   ├── follow.js          # 关注接口
│   └── admin*.js          # 后台管理接口
├── views/                  # 页面组件
│   ├── user/              # 用户页面
│   ├── shop/              # 店铺页面
│   ├── voucher/           # 优惠券页面
│   ├── blog/              # 博客页面
│   └── admin/             # 后台管理页面
├── layouts/               # 布局组件
│   ├── MainLayout.vue     # 主布局
│   └── AdminLayout.vue    # 后台布局
└── stores/                # Pinia 状态管理
```

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## API 配置

前端默认代理后端地址为 `http://localhost:8080`，可在 `vite.config.js` 中修改。

## 相关链接

- 后端仓库：https://github.com/sysu-2627/locallife-main
