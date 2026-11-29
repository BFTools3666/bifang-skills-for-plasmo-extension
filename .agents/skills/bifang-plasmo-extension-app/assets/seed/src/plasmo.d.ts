declare module "*.css"

declare namespace NodeJS {
  /** 说明 ProcessEnv 的稳定结构与职责边界。 */
  interface ProcessEnv {
    PLASMO_PUBLIC_APP_ENV?: "dev" | "test" | "beta" | "release"
    PLASMO_PUBLIC_API_BASE_URL?: string
    PLASMO_PUBLIC_BUILD_VERSION?: string
    PLASMO_PUBLIC_LOG_LEVEL?: "debug" | "info" | "warn" | "error"
    PLASMO_PUBLIC_REQUEST_TIMEOUT_MS?: string
  }
}
