---
name: bifang-plasmo-extension-app
description: 创建或维护 Plasmo 浏览器扩展时使用。接入 Chrome MV3、Firefox MV2、React popup 和 options、主题及多语言资源。
---

# Plasmo Extension 工程接线

- Popup、options 等实际 React 界面遵循 [共用 React 标准](https://github.com/BFTools3666/bifang-skills-for-react/blob/main/.agents/skills/bifang-react-foundation/SKILL.md)。扩展入口、权限与打包由 Plasmo 和目标浏览器约束。
- 创建选择 `plasmo-extension.adapter`。用 `extension` 一次启用双目标，也可在 `targetPlatforms` 选 `chrome-mv3` 或 `firefox-mv2`。下游成员为 `<projectId>_extension`。
- 使用 Harness `ui.identity` 提供的 `icon.png` 接入成员的 `assets/icon.png`，由 Plasmo 构建处理实际浏览器资源。
- `serverMode` 和三套 BaseURL 与 React Web 的公开配置一致。扩展要从授权 API 进行跨域请求时，按实际请求上下文复核两种 manifest 形式、主机权限或同源方案。
- 从该成员运行 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm test` 和 `pnpm dev`。启用 Firefox 时也可运行 `pnpm dev:firefox`。
- `pnpm build` 检查启用目标的 manifest，`pnpm package` 另外输出 ZIP。浏览器的三段稳定版本来自成员 `package.json.version`。

在 `adapterOptions.plasmo-extension` 提供 `description`、`descriptionZh`、`primaryColor`、`serverMode` 及适用阶段的 `devBaseUrl`、`testBaseUrl`、`betaBaseUrl`、`releaseBaseUrl`。沿用旧创建请求时可读取 `developmentBaseUrl`。
