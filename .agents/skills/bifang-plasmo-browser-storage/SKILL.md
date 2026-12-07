---
name: bifang-plasmo-browser-storage
description: 在 Plasmo 扩展中按真实上下文和最小宿主权限接入存储及跨上下文通信。
---

# Plasmo 扩展存储

按 [共用 React 存储标准](https://github.com/BFTools3666/bifang-skills-for-react/blob/main/.agents/skills/web-implement-browser-storage/SKILL.md) 实施数据校验、迁移和失败处理。先确认消费者是 popup、options、content script 还是后台。

后台 service worker 缺少 Window 和 DOM。使用已批准的宿主存储及消息接口，并在实际 Chrome MV3 或 Firefox MV2 目标验证执行上下文、权限、生命周期及跨上下文隔离。宿主边界改变时加载 `plasmo-extension.compatibility`。

跨上下文状态读取、后台重启恢复和 Port 清理见 [后台状态与 Port 验收](../web-review-extension-compatibility/references/background-and-ports.md)。
