# 项目启动指南

## 环境要求

- Node.js 18+ 
- pnpm (推荐) 或 npm/yarn

## 安装步骤

### 0. 安装 pnpm（如果还没有）

```bash
npm install -g pnpm
```

或者使用 Homebrew (macOS):
```bash
brew install pnpm
```

### 1. 安装依赖

```bash
pnpm install
```

### 2. 启动开发服务器

**方式一：一键启动前后端（推荐）**

```bash
pnpm start
```

这个命令会同时启动前端和后端服务，并在控制台显示彩色日志。

**方式二：分别启动**

在两个终端窗口中分别运行：

**终端1 - 启动前端开发服务器:**

```bash
pnpm run dev
```

前端将运行在: `http://localhost:3000`

**终端2 - 启动后端服务器:**

```bash
pnpm run server:dev
```

后端将运行在: `http://localhost:3001`

### 3. 访问应用

打开浏览器访问: `http://localhost:3000`

## 项目结构

```
VRW/
├── src/                    # 前端源代码
│   ├── assets/            # 静态资源
│   │   └── styles/        # 全局样式
│   ├── components/        # 可复用组件
│   ├── views/             # 页面组件
│   │   ├── HomePage.vue              # 首页
│   │   ├── SelectFilePage.vue        # 选择文件页
│   │   ├── ImageEditorPage.vue       # 图片编辑页
│   │   ├── VideoEditorPage.vue       # 视频编辑页
│   │   ├── ProcessingPage.vue        # 处理中页
│   │   └── DownloadPage.vue          # 下载页
│   ├── router/            # 路由配置
│   ├── stores/            # Pinia状态管理
│   ├── types/             # TypeScript类型定义
│   ├── utils/             # 工具函数
│   ├── App.vue            # 根组件
│   └── main.ts            # 入口文件
├── server/                # 后端代码
│   ├── index.js          # Express服务器
│   └── uploads/          # 上传文件存储目录
├── public/               # 公共静态资源
├── package.json          # 项目配置
├── vite.config.ts        # Vite配置
└── tsconfig.json         # TypeScript配置
```

## 功能特性

### 已实现功能

✅ **首页**
- Apple风格简约设计
- 流畅的动画效果
- 响应式布局

✅ **文件上传**
- 拖拽上传
- 点击选择文件
- 支持图片(PNG, JPG, WebP)和视频(MP4, MOV)

✅ **图片编辑**
- 鼠标框选水印区域
- 拖动和调整区域大小
- 多个水印区域支持
- 实时预览

✅ **视频编辑**
- 视频播放控制
- 时间轴选择
- 添加水印区域(带时间范围)
- 多区域管理

✅ **处理页面**
- 进度显示
- 预计剩余时间
- 处理完成/失败状态

✅ **下载页面**
- 文件预览
- 一键下载
- 社交分享
- 最近处理文件列表

✅ **设置面板**
- 去除模式选择(智能填充/模糊/透明化/马赛克)
- 处理强度调节
- 边缘羽化设置
- 自动检测选项

## 技术栈

### 前端
- **Vue 3** - 渐进式JavaScript框架
- **TypeScript** - 类型安全
- **Vite** - 快速的构建工具
- **Vue Router** - 路由管理
- **Pinia** - 状态管理
- **Axios** - HTTP客户端

### 后端
- **Node.js** - JavaScript运行时
- **Express** - Web框架
- **Multer** - 文件上传中间件
- **CORS** - 跨域资源共享

### 设计
- **Apple风格** - 简约、留白、优雅
- **自定义CSS** - 无UI框架依赖
- **响应式设计** - 移动端适配
- **流畅动画** - CSS动画和过渡

## 设计理念

### Apple风格设计原则

1. **简约留白**
   - 大量留白空间
   - 聚焦核心内容
   - 视觉层次清晰

2. **Typography**
   - Inter字体(类似SF Pro)
   - 清晰的字体层级
   - 合适的行高和字间距

3. **色彩系统**
   - 主色: #0071E3 (Apple Blue)
   - 语义化颜色
   - 柔和的背景色

4. **交互反馈**
   - 微妙的悬停效果
   - 平滑的过渡动画
   - 清晰的状态反馈

5. **圆角和阴影**
   - 适度的圆角
   - 柔和的阴影
   - 提升视觉层次

## 开发说明

### 添加新页面

1. 在 `src/views/` 创建新的Vue组件
2. 在 `src/router/index.ts` 添加路由
3. 遵循现有的设计风格

### 修改样式

全局样式变量在 `src/assets/styles/main.css`:
- 颜色: `--color-*`
- 间距: `--spacing-*`
- 字体: `--font-size-*`
- 圆角: `--radius-*`
- 阴影: `--shadow-*`

### 状态管理

使用Pinia store (`src/stores/fileStore.ts`):
- `currentFile` - 当前处理的文件
- `watermarkRegions` - 水印区域列表
- `settings` - 处理设置
- `processedFile` - 处理结果
- `recentFiles` - 最近文件

## 后续优化建议

### 功能增强

1. **实际水印去除算法**
   - 集成OpenCV或类似库
   - AI模型支持
   - 批量处理

2. **用户体验**
   - 自动水印检测
   - 历史记录持久化
   - 快捷键支持

3. **性能优化**
   - 大文件分片上传
   - 处理队列管理
   - 缓存策略

4. **部署**
   - Docker容器化
   - CDN配置
   - 负载均衡

## 故障排除

### 端口被占用

如果端口3000或3001被占用，修改配置：

**前端端口** - `vite.config.ts`:
```typescript
server: {
  port: 3002, // 修改为其他端口
  //...
}
```

**后端端口** - `server/index.js`:
```javascript
const PORT = process.env.PORT || 3002 // 修改为其他端口
```

### 文件上传失败

检查:
1. `server/uploads/` 目录是否存在
2. 文件大小是否超过100MB
3. 文件格式是否支持

### 样式问题

清除浏览器缓存并重新加载

## License

MIT

---

享受使用这个项目！如有问题，请查看代码注释或联系开发者。

