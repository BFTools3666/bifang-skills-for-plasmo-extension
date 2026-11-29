import "@mantine/core/styles.css"
import "./style.css"
import "./i18n"
import { RouterProvider } from "@tanstack/react-router"
import { AppErrorBoundary } from "./observability/AppErrorBoundary"
import { createExtensionRouter } from "./extension-router"
import { Providers } from "./providers"

const router = createExtensionRouter("options")

/** 说明 Options 的稳定结构与职责边界。 */
export default function Options() {
  return (
    <AppErrorBoundary>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </AppErrorBoundary>
  )
}
