---
name: bifang-plasmo-extension-app
description: 在毕方 Harness 中创建或核对 Plasmo 扩展的 Chrome MV3 与 Firefox MV2 宿主、语言资源和 popup/options 接线。
---

# Plasmo Extension 工程接线

- Popup、options 等实际 React 界面遵循 [共用 React 标准](../../../../bifang-skills-for-react/.agents/skills/bifang-react-foundation/SKILL.md)。扩展入口、权限与打包由 Plasmo 和目标浏览器约束。
- 创建选择 `plasmo-extension.adapter`。用 `extension` 一次启用双目标，也可在 `targetPlatforms` 选 `chrome-mv3` 或 `firefox-mv2`。下游成员为 `<projectId>_extension`。
- 使用 Harness `ui.identity` 提供的 `icon.png` 接入成员的 `assets/icon.png`，由 Plasmo 构建处理实际浏览器资源。
- `serverMode` 和三套 BaseURL 与 React Web 的公开配置一致。扩展要从授权 API 进行跨域请求时，按实际请求上下文复核两种 manifest 形式、主机权限或同源方案。
- 从该成员运行 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm test` 和 `pnpm dev`。启用 Firefox 时也可运行 `pnpm dev:firefox`。
- `pnpm build` 检查启用目标的 manifest，`pnpm package` 另外输出 ZIP。浏览器的三段稳定版本来自成员 `package.json.version`。

前端选项支持 `description`、`descriptionZh`、`primaryColor`、`serverMode`、`developmentBaseUrl`、`testBaseUrl` 与 `releaseBaseUrl`，置于 `adapterOptions.plasmo-extension`。
