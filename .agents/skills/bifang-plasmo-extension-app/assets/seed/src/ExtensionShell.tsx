import { Text } from "@mantine/core"
import { Outlet } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { useEffect } from "react"
import { BUILD_VERSION } from "./buildVersion"
import { createLogger } from "./observability/logger"

/** 区分当前独立的扩展执行入口。 */
interface ExtensionShellProps {
  surface: "popup" | "options"
}

/** 挂载真实子路由，保留入口日志与构建版本。 */
export function ExtensionShell({ surface }: ExtensionShellProps) {
  const { t } = useTranslation()

  useEffect(() => {
    const logger = createLogger("surface." + surface)
    const handleError = (event: ErrorEvent) => {
      logger.error("window_error", { error: event.error ?? event.message, surface })
    }
    const handleRejection = (event: PromiseRejectionEvent) => {
      logger.error("unhandled_rejection", { error: event.reason, surface })
    }
    window.addEventListener("error", handleError)
    window.addEventListener("unhandledrejection", handleRejection)
    if (process.env.PLASMO_PUBLIC_APP_ENV === "dev" || process.env.PLASMO_PUBLIC_APP_ENV === "test") {
      logger.info("surface_started", { surface })
    }
    return () => {
      window.removeEventListener("error", handleError)
      window.removeEventListener("unhandledrejection", handleRejection)
    }
  }, [surface])

  return (
    <div className={surface === "popup" ? "popup-shell" : undefined}>
      <Outlet />
      <footer>
        <Text c="dimmed" size="xs">
          {t("buildVersion", { version: BUILD_VERSION })}
        </Text>
      </footer>
    </div>
  )
}
