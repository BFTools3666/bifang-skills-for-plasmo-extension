---
name: bifang-package-plasmo-extension
description: 按实际浏览器目标构建 Plasmo，检查 Chrome MV3 与 Firefox MV2 产物的版本、popup/options 入口和 ZIP。
---

# 构建与打包 Plasmo 扩展

1. 用 [打包指引表单](references/package-form.json) 从成员配置确定本轮浏览器。发布能力为 `plasmo-extension.package`。`all` 按扩展成员实际启用的目标展开。
2. 从扩展成员运行 `pnpm typecheck` 和 `pnpm test`，按项目发布流程执行 `pnpm run package <目标>`。
3. 按每个目标收集本轮的 `build/<目标>-prod.zip`，并核对归档里的 `manifest.json`、版本、popup/options 入口、权限、CSP 和语言。在所选浏览器载入对应的生产构建目录并验收受影响功能。商店提交沿用该项目的交付流程。
