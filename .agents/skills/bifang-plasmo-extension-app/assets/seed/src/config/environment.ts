import { createAppConfig, isReleaseStage } from "./environment.schema"

/** 说明 IS_RELEASE_BUILD 的稳定结构与职责边界。 */
export const IS_RELEASE_BUILD = isReleaseStage(process.env.PLASMO_PUBLIC_APP_ENV)

/** 说明 APP_CONFIG 的稳定结构与职责边界。 */
export const APP_CONFIG = createAppConfig({
  appEnv: process.env.PLASMO_PUBLIC_APP_ENV,
  apiBaseUrl: process.env.PLASMO_PUBLIC_API_BASE_URL,
  logLevel: process.env.PLASMO_PUBLIC_LOG_LEVEL,
  requestTimeoutMs: process.env.PLASMO_PUBLIC_REQUEST_TIMEOUT_MS
})
