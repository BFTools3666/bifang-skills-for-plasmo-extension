import { Anchor, Container, Paper } from "@mantine/core"
import { useQueryErrorResetBoundary } from "@tanstack/react-query"
import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { useEffect, useRef, useState } from "react"
import { HttpErrorView } from "./HttpErrorView"
import { createLogger } from "../../../observability/logger"

const logger = createLogger("router")

/** 当前 Popup/Options Router 各自恢复读取；401/403 没有重试或伪登录动作。 */
export function ExtensionRouteErrorPage({ error }: ErrorComponentProps) {
  const { t } = useTranslation()
  const router = useRouter()
  const { reset } = useQueryErrorResetBoundary()
  const [retrying, setRetrying] = useState(false)
  const inFlight = useRef(false)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    reset()
    return () => {
      mounted.current = false
    }
  }, [reset])
  /** 等待当前入口路由读取重新执行，失败继续显示恢复入口。 */
  async function retry(): Promise<void> {
    if (inFlight.current) return
    inFlight.current = true
    setRetrying(true)
    try {
      reset()
      await router.invalidate({ sync: true })
    } catch {
      logger.error("route_retry_failed", { surface: "extension", reason: "retry_failed" })
    } finally {
      inFlight.current = false
      if (mounted.current) setRetrying(false)
    }
  }
  return (
    <Container size="sm" py="md">
      <Paper p="md" withBorder>
        <HttpErrorView
          error={error}
          headingOrder={1}
          onRetry={retry}
          retrying={retrying}
          homeLink={
            <Anchor component={Link} to="/">
              {t("backHome")}
            </Anchor>
          }
        />
      </Paper>
    </Container>
  )
}
