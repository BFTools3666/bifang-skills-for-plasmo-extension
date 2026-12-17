---
name: bifang-plasmo-extension-app
description: 创建或维护 Plasmo 浏览器扩展时使用。接入 Chrome MV3、Firefox MV2、React popup 和 options、主题及多语言资源。
---

# Plasmo Extension 工程接线

弹窗销毁、异步读取或窄屏适配时查[短生命周期界面](references/popup-lifecycle.md)。

- Popup、options 等实际 React 界面遵循 [共用 React 标准](https://github.com/BFTools3666/bifang-skills-for-react/blob/main/.agents/skills/bifang-react-foundation/SKILL.md)。扩展入口、权限与打包由 Plasmo 和目标浏览器约束。
- 创建选择 `plasmo-extension.adapter`。同时选择 `chrome-mv3` 与 `firefox-mv2` 即启用双目标。下游成员为 `<projectId>_extension`。
- 使用 Harness `ui.identity` 提供的 `icon.png` 接入成员的 `assets/icon.png`，由 Plasmo 构建处理实际浏览器资源。
- 扩展从成员 `.env.dev`、`.env.test`、`.env.beta` 和 `.env.release` 读取 `PLASMO_PUBLIC_API_BASE_URL`，并根据构建阶段的服务地址派生 API 主机权限。Chrome 使用 `host_permissions`，Firefox MV2 使用 `permissions`。Firefox 匹配模式按主机授权，应用请求继续使用配置中的完整服务地址。
- 从该成员运行 `pnpm install --frozen-lockfile`、`pnpm typecheck`、`pnpm test` 和 `pnpm dev`。启用 Firefox 时也可运行 `pnpm dev:firefox`。
- 发布后由 Harness `build` 逐目标调用成员打包入口并收集 ZIP，打包脚本核对对应浏览器的 manifest。浏览器的三段稳定版本来自成员 `package.json.version`。

在 [Harness 创建表单](https://github.com/BFTools3666/bifang-harness/blob/main/.agents/skills/bifang-workflow-forms/SKILL.md) 中选择浏览器，并分别填写扩展的后端与界面主色。端侧参数读取 `adapterOptions.plasmo-extension`，后端接入方式与地址由 Harness 统一校验后传入。
