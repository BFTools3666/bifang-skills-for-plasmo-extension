---
name: bifang-package-plasmo-extension
description: 按实际浏览器目标构建 Plasmo，检查 Chrome MV3 与 Firefox MV2 产物的版本、popup/options 入口和 ZIP。
---

# 构建与打包 Plasmo 扩展

1. 用 [打包指引表单](https://github.com/BFTools3666/bifang-skills-for-plasmo-extension/blob/main/.agents/skills/bifang-package-plasmo-extension/references/package-form.json) 从成员配置确定本轮浏览器。发布能力为 `plasmo-extension.package`。`all` 按扩展成员实际启用的目标展开。
2. 从扩展成员运行 `pnpm typecheck` 和 `pnpm test`，按项目发布流程执行 `pnpm run package <目标>`。
3. 按 `BIFANG_STAGE` 使用 `.env.beta` 或 `.env.release`（接入同一 Workspace 后端且 `workspaceBackend` 已配置该阶段地址时直接沿用，不再重复询问，除非用户要求更换），收集本轮 `build/<目标>-<阶段>.zip`。核对归档的 `manifest.json`、版本、popup/options 入口、权限、CSP 和语言。浏览器端验收按本次门禁选择执行。商店提交沿用该项目的交付流程。
