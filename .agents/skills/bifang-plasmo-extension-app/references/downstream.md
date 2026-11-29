---
name: bifang-plasmo-extension-app
description: 在毕方 Harness 中创建或核对 Plasmo 扩展的 Chrome MV3 与 Firefox MV2 宿主、语言资源和 popup/options 接线。
---

# Plasmo Extension 开发入口

Popup、options 等实际 React 界面的组件、状态与测试遵循 [共用 React 标准](https://github.com/BFTools3666/bifang-skills-for-react/blob/main/.agents/skills/bifang-react-foundation/SKILL.md)。

在扩展成员执行 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm test`。用 `pnpm dev` 开发已启用的首个浏览器目标。构建用 `pnpm build`，归档用 `pnpm package`，可带 `chrome-mv3` 或 `firefox-mv2` 指定一个目标。

显示名称与描述同步维护在 `src/brand.ts` 和 `locales/`。扩展版本来自 `package.json.version`。按用户功能核对实际运行的 popup、options 和所需权限。

图标从项目能力地图的 `ui.identity` 取得。将 `icon.png` 接到 `assets/icon.png`，核对目标浏览器构建后的 manifest 与资源路径。
