# bifang-skills-for-plasmo-extension

提供 Plasmo 的 popup、options、浏览器路由解析、主题、语言与构建脚手架。能力包含 Chrome MV3 / Firefox MV2 兼容检查、浏览器存储接线和 ZIP 打包。

与 [共用 React 标准](https://github.com/BFTools3666/bifang-skills-for-react) 放在同一个父目录。适配器自动加载 React 组件、状态和验证基线。跨上下文存储及消息接线使用 `plasmo-extension.browser-storage`，它加载共用 React 存储标准。

- [能力登记](pack.json)
- [工程接线](.agents/skills/bifang-plasmo-extension-app/SKILL.md)
- [构建与交付](.agents/skills/bifang-package-plasmo-extension/SKILL.md)

从同级 [bifang-harness](https://github.com/BFTools3666/bifang-harness) 执行 `node scripts/harness.mjs load --select plasmo-extension.adapter`。创建与后续工程管理走 Harness 生命周期。工作区之外可使用 `--packs-dir` 指向包含本项目的父目录。

本包源自 [Web / Extension Harness 模板](https://github.com/BFTools3666/bifang-web-extension-harness-template/tree/ba9f7d1be6b33c6f6b80e172f24cd6b3ae8114c1)。源码保留原有中英文许可。
