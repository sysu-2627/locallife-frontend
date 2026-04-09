# LocalLife 前端项目

基于 Vue3 + Vite 构建的本地生活服务平台前端项目。

## 技术栈

- **框架**: Vue 3 (Composition API)
- **构建工具**: Vite 5
- **路由**: Vue Router 4
- **状态管理**: Pinia
- **HTTP 客户端**: Axios
- **UI 组件库**: Element Plus
- **样式预处理**: Sass

## 项目结构

```
locallife-frontend/
├── src/
│   ├── api/              # API 接口封装
│   │   ├── user.js       # 用户相关 API
│   │   ├── shop.js       # 店铺相关 API
│   │   ├── shopType.js   # 店铺类型 API
│   │   ├── voucher.js    # 优惠券 API
│   │   ├── voucherOrder.js # 优惠券订单 API
│   │   ├── blog.js       # 博客 API
│   │   ├── follow.js     # 关注 API
│   │   └── upload.js     # 文件上传 API
│   ├── assets/           # 静态资源
│   │   └── style/        # 公共样式
│   ├── components/       # 公共组件（待扩展）
│   ├── layouts/          # 布局组件
│   │   └── MainLayout.vue # 主布局
│   ├── router/           # 路由配置
│   │   └── index.js      # 路由定义
│   ├── stores/           # Pinia 状态管理
│   │   └── user.js       # 用户状态管理
│   ├── utils/            # 工具函数
│   │   ├── request.js    # Axios 封装
│   │   └── index.js      # 通用工具函数
│   ├── views/            # 页面组件
│   │   ├── user/         # 用户相关页面
│   │   ├── shop/         # 店铺相关页面
│   │   ├── voucher/      # 优惠券相关页面
│   │   ├── blog/         # 博客相关页面
│   │   ├── Home.vue      # 首页
│   │   └── NotFound.vue  # 404 页面
│   ├── App.vue           # 根组件
│   └── main.js           # 入口文件
├── index.html            # HTML 模板
├── package.json          # 项目配置
├── vite.config.js        # Vite 配置
└── README.md             # 项目说明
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

## 功能模块

### 已实现框架

- ✅ 项目基础架构
- ✅ 路由配置和导航守卫
- ✅ API 请求封装（Axios）
- ✅ 用户状态管理（Pinia）
- ✅ 基础布局组件
- ✅ 登录/注册页面框架
- ✅ 主要功能模块页面框架

### 待实现功能

- ⏳ 用户管理（登录、注册、个人中心、签到）
- ⏳ 店铺管理（店铺列表、店铺详情、店铺类型、搜索）
- ⏳ 优惠券功能（优惠券列表、秒杀抢购、核销）
- ⏳ 博客社区（发布博客、点赞、评论、关注用户博客）
- ⏳ 关注功能（关注/取消关注、共同关注）

## API 配置

项目默认配置后端 API 地址为 `http://localhost:8080`，可在 `vite.config.js` 中修改代理配置。

## 开发规范

- 使用 Composition API 编写组件
- 使用 `<script setup>` 语法
- 遵循 Vue 3 官方风格指南
- 使用 Element Plus 组件库
- 样式使用 Scss 预处理器

## 注意事项

1. 后端服务需要运行在 `http://localhost:8080`
2. 登录功能需要后端支持 Session 或 Token 认证
3. 文件上传功能需要配置正确的上传路径
4. 各功能模块的具体实现需要根据后端 API 返回的数据结构进行调整

