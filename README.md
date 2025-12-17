# 📚 AI 小说生成器

一个基于 React + Vite 构建的 AI 小说生成器，使用本地 Ollama 模型进行创作，支持流式输出和持续创作。

![React](https://img.shields.io/badge/React-19.2-blue?logo=react)
![Vite](https://img.shields.io/badge/Vite-7.2-purple?logo=vite)
![Ant Design](https://img.shields.io/badge/Ant%20Design-6.1-blue?logo=antdesign)
![Ollama](https://img.shields.io/badge/Ollama-0.6-green)

## ✨ 功能特点

- 🤖 **本地 AI 模型** - 使用 Ollama 运行本地大语言模型，保护隐私
- 📝 **流式输出** - 实时显示 AI 生成的内容，体验流畅
- 🎨 **自定义提示词** - 支持添加多个自定义提示词，精确控制创作方向
- 🔄 **持续创作** - 可以继续生成，并指定后续情节发展方向
- 📱 **响应式设计** - 可折叠侧边栏，适配不同屏幕尺寸
- 🎯 **模型选择** - 自动获取本地可用模型列表，自由切换

## 🚀 快速开始

### 前置要求

1. **安装 Node.js** (推荐 v18+) 或 **Bun**
2. **安装并运行 Ollama**

   ```bash
   # macOS
   brew install ollama

   # 启动 Ollama 服务
   ollama serve

   # 下载一个模型（如 qwen2.5）
   ollama pull qwen2.5:7b
   ```

### 安装依赖

```bash
# 使用 npm
npm install

# 或使用 bun
bun install
```

### 启动开发服务器

```bash
# 使用 npm
npm run dev

# 或使用 bun
bun dev
```

访问 http://localhost:5173 即可开始使用。

## 📖 使用说明

1. **选择模型** - 从下拉菜单中选择本地已安装的 Ollama 模型
2. **输入主题** - 在"小说主题"输入框中描述你想要的小说主题
3. **添加提示词**（可选）- 点击"添加提示词"按钮，添加额外的创作要求（如人物设定、背景设定等）
4. **开始创作** - 点击"开始创作"按钮，AI 将开始生成小说内容
5. **继续创作** - 生成完成后，可以在"后续情节发展"中输入方向，继续生成更多内容
6. **重新开始** - 点击"重新开始"按钮可以清空所有内容，开始新的创作

## 🛠️ 技术栈

| 技术                                | 说明               |
| ----------------------------------- | ------------------ |
| [React 19](https://react.dev/)      | 前端框架           |
| [Vite](https://vite.dev/)           | 构建工具           |
| [Ant Design 6](https://ant.design/) | UI 组件库          |
| [Ollama](https://ollama.ai/)        | 本地 AI 模型运行时 |
| [Marked](https://marked.js.org/)    | Markdown 渲染      |

## 📁 项目结构

```
novel-generator/
├── public/              # 静态资源
├── src/
│   ├── App.jsx          # 主应用组件
│   ├── App.css          # 应用样式
│   ├── main.jsx         # 入口文件
│   ├── index.css        # 全局样式
│   └── assets/          # 资源文件
├── index.html           # HTML 入口
├── vite.config.js       # Vite 配置
├── eslint.config.js     # ESLint 配置
└── package.json         # 项目依赖
```

## 📝 可用脚本

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview

# 代码检查
npm run lint
```
