// @vitest-environment jsdom
import "./i18n"
import { render, screen, waitFor } from "@testing-library/react"
import { RouterProvider } from "@tanstack/react-router"
import userEvent from "@testing-library/user-event"
import { expect, test } from "vitest"
import i18n from "./i18n"
import { createExtensionRouter } from "./extension-router"
import { Providers } from "./providers"

/** 验证独立入口只挂载工程布局，不生成欢迎页或计数器。 */
test.each(["popup", "options"] as const)("mounts the %s routing foundation", async (surface) => {
  await i18n.changeLanguage("en")
  const router = createExtensionRouter(surface)
  const view = render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  )
  expect(await screen.findByText("Build version: development")).toBeInTheDocument()
  expect(screen.queryByRole("heading")).not.toBeInTheDocument()
  expect(screen.queryByRole("button", { name: "Test local state" })).not.toBeInTheDocument()
  await i18n.changeLanguage("zh")
  expect(await screen.findByText("构建版本：development")).toBeInTheDocument()
  expect(router.history.location.pathname).toBe("/")
  view.unmount()
  await i18n.changeLanguage("en")
})

/** 验证 Options 未知 hash 的恢复行为与语言一致。 */
test.each(["en", "zh"] as const)("recovers an unknown options hash in %s", async (language) => {
  await i18n.changeLanguage(language)
  const originalUrl = window.location.href
  window.history.replaceState(
    null,
    "",
    window.location.pathname + window.location.search + "#/missing"
  )
  try {
    const user = userEvent.setup()
    const router = createExtensionRouter("options")
    const view = render(
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    )
    const title = i18n.t("notFoundTitle")
    const backHome = language === "en" ? "Back to home" : "返回首页"
    expect(await screen.findByRole("heading", { name: title, level: 1 })).toBeInTheDocument()
    await user.click(screen.getByRole("link", { name: backHome }))
    await waitFor(() =>
      expect(screen.queryByRole("heading", { name: title })).not.toBeInTheDocument()
    )
    expect(router.history.location.pathname).toBe("/")
    view.unmount()
  } finally {
    window.history.replaceState(null, "", originalUrl)
    await i18n.changeLanguage("en")
  }
})

/** 验证 Options 的 hash 状态在重建路由后恢复。 */
test("restores options hash navigation after a reload", async () => {
  const originalUrl = window.location.href
  window.history.replaceState(null, "", window.location.pathname + window.location.search)
  try {
    const router = createExtensionRouter("options")
    const view = render(
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    )
    expect(await screen.findByText("Build version: development")).toBeInTheDocument()
    await router.navigate({ to: "/", hash: "probe" })
    expect(window.location.hash).toContain("probe")
    view.unmount()
    const reloaded = createExtensionRouter("options")
    render(
      <Providers>
        <RouterProvider router={reloaded} />
      </Providers>
    )
    expect(await screen.findByText("Build version: development")).toBeInTheDocument()
    expect(reloaded.history.location.href).toContain("probe")
  } finally {
    window.history.replaceState(null, "", originalUrl)
  }
})
