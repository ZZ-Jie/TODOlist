# Todo待办 - 桌面版 (Tauri 优化版)

一款基于 **Tauri v2 + React + TypeScript** 构建的现代化待办事项管理桌面应用。

![应用截图](./public/example2.png)

## 🚀 项目核心优势

- **极致性能**: 从 Electron 迁移至 Tauri，架构更加精简。Rust 驱动的运行时让应用启动近乎瞬时，资源占用极低。
- **超小体积**: 经过深度优化（代码分割、Tree-shaking、Terser 压缩），安装包体积仅为原 Electron 版的 **5%**（约 5MB-8MB）。
- **原生视觉**: 完美支持 Windows Mica/Acrylic (云母/亚克力) 毛玻璃效果，提供清透、高级的 macOS 风格 UI 体验。
- **开箱即用**: 零配置快速启动，集成了 `tauri-plugin-store` 自动处理数据持久化，真正做到下载即运行。
- **代码优雅**: 采用现代 React 19Hooks 模式，结构清晰，逻辑与 UI 分离，极易进行二次开发和功能扩展。

## ✨ 功能特性

- ✅ **高效交互** - 简洁的待办录入，支持快捷键操作
- 🎨 **动态主题** - 内置多套 Apple 风格渐变主题，支持 30 分钟自动切换
- 📌 **窗口置顶** - 支持一键切换始终置顶模式，方便随时查看任务
- 💾 **数据安全** - 本地存储，不经过任何第三方服务器，保护个人隐私
- 🌟 **高级 UI** - 包含鼠标跟随光效、平滑动画及阴影效果

---

## 🔧 环境要求

- **Node.js**: 18.0 或更高版本
- **Rust**: 1.70+ (用于编译 Tauri)
- **WebView2**: Windows 10/11 系统内置
- **操作系统**: Windows 10/11 (推荐), macOS, Linux

---

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 开发模式

```bash
npm run dev
```

### 3. 构建打包

```bash
npm run tauri:build
```

---

## 🛠️ 打包自定义指南

如果您需要修改软件的发布信息或图标，请参考以下步骤：

### 修改软件信息
所有元数据均在 [tauri.conf.json](src-tauri/tauri.conf.json) 中配置：
- **产品名称**: 修改 `productName` 字段。
- **版本号**: 修改 `version` 字段。
- **唯一标识符**: 修改 `identifier` 字段（建议使用 `com.yourname.app` 格式）。
- **窗口标题**: 修改 `app > windows > title`。

### 替换应用图标
1. 准备一张 **1024x1024** 的透明 PNG 图片。
2. 运行以下命令自动生成所有平台图标：
   ```bash
   npx tauri icon /path/to/your/source-icon.png
   ```
   *该命令会自动更新 `src-tauri/icons` 目录下的所有图标文件。*

### 修改版权信息
在 [tauri.conf.json](src-tauri/tauri.conf.json) 的 `bundle > copyright` 中设置您的版权声明。

---

## 📄 开源协议

本项目基于 [MIT](./LICENSE) 协议开源。
