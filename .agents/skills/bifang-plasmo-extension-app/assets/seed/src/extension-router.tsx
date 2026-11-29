import {
  createHashHistory,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter
} from "@tanstack/react-router"
import { ExtensionShell } from "./ExtensionShell"
import { ExtensionNotFoundPage } from "./ExtensionNotFoundPage"
import { ExtensionRouteErrorPage } from "./data/api/client/ExtensionRouteErrorPage"
import { createLogger } from "./observability/logger"

const routerLogger = createLogger("router")

/** 约束 Extension 路由所属的独立入口。 */
type ExtensionSurface = "popup" | "options"

/** 为 Popup 和 Options 分别创建单入口路由树与历史记录。 */
export function createExtensionRouter(surface: ExtensionSurface) {
  const rootRoute = createRootRoute({
    component: () => <ExtensionShell surface={surface} />,
    notFoundComponent: ExtensionNotFoundPage
  })
  const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/" })
  return createRouter({
    defaultErrorComponent: ExtensionRouteErrorPage,
    defaultOnCatch: (error) => routerLogger.error("route_failed", { surface, error }),
    routeTree: rootRoute.addChildren([indexRoute]),
    history:
      surface === "popup" ? createMemoryHistory({ initialEntries: ["/"] }) : createHashHistory()
  })
}

declare module "@tanstack/react-router" {
  /** 绑定 Extension 代码路由工厂的类型注册。 */
  interface Register {
    router: ReturnType<typeof createExtensionRouter>
  }
}
