# Todo待办 - 桌面版

一款简洁美观的待办事项管理桌面应用，基于 Electron + React + TypeScript 开发。——Main by AI

- 毛玻璃效果。
- 支持置顶在桌面
- 支持一键导入导出历史记录。

![应用截图](./public/example2.png)

## ✨ 功能特性

- ✅ **添加待办事项** - 按 Enter 键确认添加
- ✔️ **标记完成/未完成** - 点击圆形复选框切换状态
- 📌 **置顶窗口功能** - 窗口始终保持在最前
- 💾 **自动保存到本地** - 数据持久化存储
- 🗑️ **清空已完成事项** - 一键清理完成的任务
- 📊 **显示未完成数量** - 实时统计待办数量
- 🌟 **毛玻璃视觉效果** - 现代化 UI 设计

---

## 🔧 环境要求

- **Node.js**: 18.0 或更高版本
- **npm**: 9.0+ 或 **yarn**: 1.22+
- **操作系统**: Windows 10/11（主要支持）

---

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/ZZ-Jie/TODOlist.git 
cd todo-app  
```

### 2. 安装依赖

```bash
npm install  
# 或使用 yarn  
yarn install  
```

### 3. 开发模式运行

```bash
npm run dev  
```

这将同时启动 Vite 开发服务器和 Electron 应用，支持热重载。

### 4. 生产环境打包

```bash
npm run electron:build  
```

---

## 📁 项目结构

```
Todo/  
├── public/                      # 静态资源目录  
│   ├── example.png             # 应用截图
│   └── icon.ico               # 应用图标
│  
├── src/                         # 源代码目录  
│   ├── assets/                 # 静态资源（会被 Vite 处理）  
│   │   ├── hero.png           # 应用主图  
│   │   ├── react.svg          # React Logo  
│   │   └── vite.svg           # Vite Logo  
│   ├── App.css                # 应用样式（毛玻璃效果、自定义UI）  
│   ├── App.tsx                # 主应用组件（待办事项核心逻辑）  
│   ├── index.css              # 全局样式  
│   └── main.tsx               # React 入口文件  
│  
├── main.cjs                    # Electron 主进程入口  
├── preload.cjs                 # Electron 预加载脚本（IPC 桥接）  
├── package.json                # 项目配置与依赖  
├── vite.config.ts              # Vite 构建配置  
├── tsconfig.json               # TypeScript 主配置  
├── tsconfig.app.json           # TypeScript 应用配置  
├── tsconfig.node.json          # TypeScript Node 配置  
├── eslint.config.js            # ESLint 配置  
├── index.html                  # HTML 入口模板  
├── .gitignore                  # Git 忽略文件配置  
└── README.md                   # 项目说明文档  
```

### 构建产物目录（打包后生成）

```
dist/                           # Web 构建输出（中间产物）  
├── assets/                    # 打包后的静态资源  
└── index.html                 # 入口 HTML  
release/                        # Electron 打包输出（最终产品）  
├── win-unpacked/              # 未打包的应用文件夹  
│   ├── Todo待办.exe          # 可执行文件  
│   ├── resources/             # 应用资源  
│   └── ...                    # 其他依赖文件  
└── Todo待办 1.0.0.exe         # 便携版（推荐使用 ⭐）  
```

---

## 🔍 核心文件说明

### Electron 核心

| 文件             | 作用            | 详细说明                                                                |
| ---------------- | --------------- | ----------------------------------------------------------------------- |
| `main.cjs`     | Electron 主进程 | 负责创建窗口、处理系统级操作（最小化/最大化/关闭/置顶）、管理数据持久化 |
| `preload.cjs`  | 预加载脚本      | 桥接主进程与渲染进程的通信（IPC），暴露安全的 API 给渲染进程            |
| `package.json` | 项目配置        | 包含依赖、脚本命令、Electron Builder 打包配置                           |

### React 前端

| 文件             | 作用       | 详细说明                                             |
| ---------------- | ---------- | ---------------------------------------------------- |
| `src/App.tsx`  | 主应用组件 | 实现待办事项的增删改查逻辑、状态管理、UI 交互        |
| `src/App.css`  | 应用样式   | 包含毛玻璃效果、自定义复选框、标题栏样式、响应式布局 |
| `src/main.tsx` | React 入口 | 挂载 React应用到 DOM，初始化应用                     |
| `index.html`   | HTML 模板  | Vite 构建的入口 HTML 文件                            |

### 配置文件

| 文件                   | 作用                                          |
| ---------------------- | --------------------------------------------- |
| `vite.config.ts`     | Vite 构建工具配置，定义构建规则、插件、代理等 |
| `tsconfig.json`      | TypeScript 编译配置主文件                     |
| `tsconfig.app.json`  | TypeScript 应用代码配置                       |
| `tsconfig.node.json` | TypeScript Node 环境配置（用于配置文件）      |
| `eslint.config.js`   | ESLint 代码规范检查配置                       |

---

## 📦 打包输出说明

### 生产环境打包

```bash
npm run electron:build  
```

### dist/ 和 release/ 的区别

| 目录         | 性质                      | 用途                           | 是否推荐使用        |
| ------------ | ------------------------- | ------------------------------ | ------------------- |
| `dist/`    | Vite 构建的 Web 资源      | 供 Electron 加载的渲染进程资源 | ❌ 中间产物，不推荐 |
| `release/` | Electron Builder 打包输出 | 完整的桌面应用程序             | ✅ 最终产品，推荐   |

### 应该使用哪个 exe？

| exe 文件                      | 位置                      | 推荐度     | 说明                                           |
| ----------------------------- | ------------------------- | ---------- | ---------------------------------------------- |
| `Todo待办 1.0.0.exe`        | `release/`              | ⭐⭐⭐⭐⭐ | **便携版，无需安装，双击即用（最推荐）** |
| `Todo待办 Setup 1.0.0.exe`  | `release/`              | ⭐⭐⭐⭐   | 安装程序，适合正式分发                         |
| `win-unpacked/Todo待办.exe` | `release/win-unpacked/` | ⭐⭐⭐     | 未打包版本，体积较大                           |
| `dist/` 中的任何 exe        | `dist/`                 | ❌ 不推荐  | 中间产物，功能不完整                           |

---

## 📖 使用指南

### 基础操作

1. **添加待办**: 在输入框中输入内容，按 `Enter` 键添加
2. **完成待办**: 点击左侧圆形复选框标记完成
3. **取消完成**: 再次点击复选框取消完成状态
4. **置顶窗口**: 点击右上角图钉图标，窗口将始终保持在最前
5. **清空已完成**: 点击底部"清空已完成"按钮
6. **窗口控制**: 使用右上角按钮进行最小化、最大化、关闭操作

### 快捷键

- `Enter` - 添加待办事项
- 鼠标点击复选框 - 切换完成状态

---

## 💾 数据存储

待办数据自动保存在本地，采用 JSON 格式存储：

- **Windows**: `%APPDATA%/Todo待办/config.json`

---

## 🛠️ 技术栈

| 技术                     | 版本 | 用途                       |
| ------------------------ | ---- | -------------------------- |
| **React**          | 19.x | 前端 UI 框架               |
| **TypeScript**     | 5.9  | 类型安全的 JavaScript 超集 |
| **Vite**           | 8.x  | 现代化构建工具             |
| **Electron**       | 41.x | 跨平台桌面应用框架         |
| **electron-store** | -    | 本地数据存储               |
| **CSS3**           | -    | 样式设计（毛玻璃效果）     |

---

## 📄 许可证

[MIT License](./LICENSE)
-----------

**Made with ZZ-Jie❤️**
如果这个项目对你有帮助，欢迎 ⭐ Star 支持！
