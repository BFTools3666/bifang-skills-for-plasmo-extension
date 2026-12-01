---
name: bifang-package-plasmo-extension
description: 按实际浏览器目标构建 Plasmo，检查 Chrome MV3 与 Firefox MV2 产物的版本、popup/options 入口和 ZIP。
---

# 构建与打包 Plasmo 扩展

1. 用 [打包指引表单](https://github.com/BFTools3666/bifang-skills-for-plasmo-extension/blob/main/.agents/skills/bifang-package-plasmo-extension/references/package-form.json) 从成员配置确定本轮浏览器。发布能力为 `plasmo-extension.package`。启用多个浏览器时逐个目标运行一次打包。
2. 在扩展成员用 `pnpm typecheck` 验证类型。按 `BIFANG_STAGE` 核对 `.env.test`、`.env.beta` 或 `.env.release`，沿用 Workspace 的服务地址。[Workspace 服务地址规则](https://github.com/BFTools3666/bifang-harness/blob/main/.agents/skills/bifang-workflow-forms/SKILL.md)
3. 源码发布后，用 Harness 的 `build --root <Workspace> --project <ID>` 预览本轮构建，再用 `--apply <摘要>` 执行。Harness 运行单元测试，在扩展成员调用 `pnpm run package <目标>`，收集 `build/<目标>-<阶段>.zip`。旧工程在 beta 或 release 缺少 `.env.release` 时使用 `<目标>-prod.zip`。既有流程可继续使用 `ship`，两者对同一打包动作采用相同摘要。
4. 适配器核对 ZIP 文件头和目录结束记录。从 Harness 返回的最终 ZIP 核对 `manifest.json`、版本、popup/options 入口、权限、CSP 和语言，并按本次门禁执行浏览器验收。商店提交沿用项目的交付流程。
