---
name: bifang-plasmo-extension-app
description: 创建或维护 Plasmo 浏览器扩展时使用。接入 Chrome MV3、Firefox MV2、React popup 和 options、主题及多语言资源。
---

# Plasmo Extension 工程接线

- Popup、options 等实际 React 界面遵循 [共用 React 标准](https://github.com/BFTools3666/bifang-skills-for-react/blob/main/.agents/skills/bifang-react-foundation/SKILL.md)。扩展入口、权限与打包由 Plasmo 和目标浏览器约束。
- 创建选择 `plasmo-extension.adapter`。可逐项选择浏览器或通过 `extension` 启用双目标。下游成员为 `<projectId>_extension`。
- 使用 Harness `ui.identity` 提供的 `icon.png` 接入成员的 `assets/icon.png`，由 Plasmo 构建处理实际浏览器资源。
- `serverMode` 和各阶段服务地址沿用 React Web 的公开配置约定。扩展页面从本阶段服务地址派生 API 主机权限，Chrome 使用 `host_permissions`，Firefox MV2 使用 `permissions`。Firefox 匹配模式不支持端口，应用请求仍绑定到已配置的完整服务地址。
- 从该成员运行 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm test` 和 `pnpm dev`。启用 Firefox 时也可运行 `pnpm dev:firefox`。
- `pnpm build` 检查启用目标的 manifest，`pnpm package` 另外输出 ZIP。浏览器的三段稳定版本来自成员 `package.json.version`。

用 `form add --select plasmo-extension.adapter` 读取浏览器、应用展示和依赖服务的具体字段。框架接线读取 `adapterOptions.plasmo-extension`。沿用旧创建请求时可读取 `developmentBaseUrl`。
