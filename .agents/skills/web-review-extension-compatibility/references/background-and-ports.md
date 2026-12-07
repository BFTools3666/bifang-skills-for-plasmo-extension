# 扩展后台状态与 Port 验收

按最终 manifest 判断后台。Chrome MV3 使用 `background.service_worker`，空闲或异常后会重新创建。Firefox MV2 使用后台脚本或页面。只有实际声明 `persistent: false` 时才把 Firefox 的空闲卸载列为该项目场景。两端均在模块顶层同步注册浏览器事件，持久状态存在已获授权的扩展存储，收到事件后再读回并验证。Port 开着仍需处理对端结束，关键状态不等到 `onSuspend` 才落盘。 [Chrome 生命周期](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle/) · [Firefox 后台脚本](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Background_scripts)

仅需一次读取时沿用现有一次消息请求。确实需要长连接时，由每个 popup、options 或 content script 的真实挂载拥有一条 Port，断开移除监听，有限退避后重新握手并读取快照。卸载、导航、身份变化或显式暂停时主动断开并取消重连。跨浏览器只传 JSON 兼容数据，验证 sender 和正文；重连会请求新快照，写入的未知结果按业务契约查询，不自动重放。 [Chrome 消息](https://developer.chrome.com/docs/extensions/develop/concepts/messaging) · [Firefox Port](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/runtime/Port)

## 只读偏好示例

[客户端示例](../assets/snapshot-port.ts) 可放入使用 Port 的 Plasmo 成员。在 Options 的 effect 中调用 `observePreferences(chrome.runtime, setPreferenceState)`，并返回其释放函数；只有收到合法快照后才显示该偏好。文件所在目录运行 `node --test snapshot-port.test.mjs` 可模拟断开、重连、卸载和重试耗尽。

后台示例放在项目真实的 Plasmo 后台入口。将 `options.html` 核对为最终 manifest 的实际页面路径，存储键沿用已有偏好写入合同。示例限定同一个扩展的 Options 页面，且需要项目已经拥有 `storage` 权限。路由查询串和片段不参与页面身份检查。消费者可能在异步读取期间断开，后台要处理回复前关闭的 Port。 [Chrome Port API](https://developer.chrome.com/docs/extensions/reference/api/runtime#type-Port)

```ts
/// <reference types="chrome" />

const optionsUrl = chrome.runtime.getURL("options.html")

chrome.runtime.onConnect.addListener(port => {
  const sender = port.sender
  if (port.name !== "preferences-snapshot-v1") return
  const senderPage = sender?.url ? new URL(sender.url) : undefined
  if (senderPage) {
    senderPage.hash = ""
    senderPage.search = ""
  }
  if (sender?.id !== chrome.runtime.id || senderPage?.href !== optionsUrl) {
    port.disconnect()
    return
  }

  let active = true
  const read = (message: unknown) => {
    if (!active || typeof message !== "object" || message === null ||
        !("kind" in message) || message.kind !== "read-preferences") return
    chrome.storage.local.get("demo-preference-enabled", result => {
      if (chrome.runtime.lastError || !active) return
      const enabled = result["demo-preference-enabled"]
      if (enabled !== undefined && typeof enabled !== "boolean") return
      try {
        port.postMessage({ kind: "preferences-snapshot", enabled: enabled ?? false })
      } catch {
        // The consumer can close while the storage read is pending.
        active = false
      }
    })
  }

  port.onMessage.addListener(read)
  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError
    active = false
    port.onMessage.removeListener(read)
  })
})
```

## 在实际产物验收

使用 [Plasmo 打包入口](../../bifang-package-plasmo-extension/SKILL.md) 同阶段产出的 Chrome 与 Firefox ZIP，再核对两份 manifest 的版本、Gecko 或 Chrome 目标、后台条目、options、权限和实际消费者。每个浏览器记录版本、扩展版本、受测上下文、触发动作与观察结果。

| 目标 | 运行与恢复观察 |
| --- | --- |
| Chrome MV3 | 解开 ZIP，在 `chrome://extensions` 开启开发者模式并加载目录。用既有业务入口改变偏好，确认已写入。关闭 worker 调试器和活动扩展页，等待后台显示不活跃，再打开 Options，确认新 worker 从持久数据读回原值。若受测功能支持测试断开，让后台只断开这条 Port，确认活动页面恢复一次连接并重读。 |
| Firefox MV2 | 在 `about:debugging#/runtime/this-firefox` 用“加载临时附加组件”选择解包后的 manifest。做同一变更后，从附加组件卡片重载，再打开 Options 核对已持久值。对非持久后台另在关闭调试器和扩展页后观察空闲卸载，并验证再次打开能恢复。用功能的同一断开场景观察新快照。 |
| 两端客户端 | 关闭 Popup 或 Options、导航离开或卸载对应组件，核对该消费者没有残留监听、打开 Port 或安排重连。再打开时仅有一条连接。若实际有 content script，复核标签页导航后释放原连接。缺少所需人工场景记录为待验。 |

终止调试器、重载整个扩展和断开单条 Port 是不同触发路径。扩展重载可能同时销毁客户端，活动客户端的重连由独立的单条连接断开场景证明。Node 模拟测试可验证客户端行为与释放逻辑，浏览器里的宿主兼容性以两边实际运行记录为准。 [Chrome 调试扩展](https://developer.chrome.com/docs/extensions/get-started/tutorial/debug) · [Firefox 临时加载](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/)
