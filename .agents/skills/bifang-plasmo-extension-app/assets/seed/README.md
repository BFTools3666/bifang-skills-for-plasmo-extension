# Plasmo Extension

进入本目录运行 `pnpm install --frozen-lockfile` 和 `pnpm dev`。用 `pnpm typecheck` 与 `pnpm test` 验证。源码发布后，通过 Harness `build` 按浏览器目标调用成员的 `pnpm run package <目标>` 并收集 ZIP，交付路径见该次构建的制品清单。扩展版本来自 `package.json.version`。

[环境与数据接线](docs/DATA_ACCESS.md)
