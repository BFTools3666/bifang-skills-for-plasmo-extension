import "@mantine/core/styles.css"
import "./style.css"
import "./i18n"
import { RouterProvider } from "@tanstack/react-router"
import { AppErrorBoundary } from "./observability/AppErrorBoundary"
import { createExtensionRouter } from "./extension-router"
import { Providers } from "./providers"

const router = createExtensionRouter("popup")

/** 说明 Popup 的稳定结构与职责边界。 */
export default function Popup() {
  return (
    <AppErrorBoundary>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </AppErrorBoundary>
  )
}
