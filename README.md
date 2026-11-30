# bifang-skills-for-plasmo-extension

提供 Plasmo 的 popup、options、浏览器路由解析、主题、语言与构建脚手架。能力包含 Chrome MV3 / Firefox MV2 兼容检查、浏览器存储接线和 ZIP 打包。

适配器自动加载 [共用 React 标准](https://github.com/BFTools3666/bifang-skills-for-react) 的组件、状态和验证基线。跨上下文存储及消息接线使用 `plasmo-extension.browser-storage`，它加载共用 React 存储标准。

- [能力登记](https://github.com/BFTools3666/bifang-skills-for-plasmo-extension/blob/main/pack.json)
- [工程接线](https://github.com/BFTools3666/bifang-skills-for-plasmo-extension/blob/main/.agents/skills/bifang-plasmo-extension-app/SKILL.md)
- [构建与交付](https://github.com/BFTools3666/bifang-skills-for-plasmo-extension/blob/main/.agents/skills/bifang-package-plasmo-extension/SKILL.md)

本包源自 [Web / Extension Harness 模板](https://github.com/BFTools3666/bifang-web-extension-harness-template/tree/ba9f7d1be6b33c6f6b80e172f24cd6b3ae8114c1)。

## 在 Harness 中使用

在 [bifang-harness](https://github.com/BFTools3666/bifang-harness) 检出目录执行。

```sh
node scripts/harness.mjs packs sync --pack plasmo-extension
# 使用返回的 cache 路径作为 --cache-dir（查看全量地图时运行 packs sync）
node scripts/harness.mjs discover --pack plasmo-extension --cache-dir "$pack_cache"
node scripts/harness.mjs load --select plasmo-extension.adapter --cache-dir "$pack_cache"
```
