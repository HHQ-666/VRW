# 水印去除工具

一个简洁优雅的图片和视频水印去除工具，采用 Apple 风格设计。

## 技术栈

- **前端**: Vue 3 + TypeScript + Vite
- **后端**: Node.js + Express
- **样式**: 原生 CSS（Apple 风格设计）

## 功能特性

- 📷 图片水印去除
- 🎬 视频水印去除
- 🎨 Apple 风格简约设计
- ✨ 流畅的动画效果
- 📱 响应式设计

## 开发

### 安装依赖

```bash
pnpm install
```

### 启动开发服务器

**一键启动前后端（推荐）:**
```bash
pnpm start
```

**或者分别启动:**

前端开发服务器:
```bash
pnpm run dev
```

后端服务器:
```bash
pnpm run server:dev
```

### 构建生产版本

```bash
pnpm run build
```

## 项目结构

```
VRW/
├── src/                  # 前端源代码
│   ├── assets/          # 静态资源
│   ├── components/      # 可复用组件
│   ├── views/           # 页面组件
│   ├── router/          # 路由配置
│   ├── stores/          # 状态管理
│   ├── types/           # TypeScript 类型
│   ├── utils/           # 工具函数
│   ├── App.vue          # 根组件
│   └── main.ts          # 入口文件
├── server/              # 后端代码
│   ├── index.js         # Express 服务器
│   └── uploads/         # 上传文件存储
└── public/              # 公共资源
```

## 使用说明

1. 访问首页
2. 选择要处理的图片或视频文件
3. 在编辑页面标记水印区域
4. 开始处理
5. 下载处理后的文件

## License

MIT

