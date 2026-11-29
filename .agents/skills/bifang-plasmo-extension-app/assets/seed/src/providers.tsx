import type { PropsWithChildren } from "react"
import { MantineProvider, createTheme } from "@mantine/core"
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { BRAND } from "./brand"
import { createLogger } from "./observability/logger"
import { colorSchemeManager } from "./data/storage/colorScheme"
import { HttpFeedback } from "./data/api/client/HttpErrorView"
import { reportHttpError } from "./data/api/client/httpFeedback"
import { retryHttpQuery } from "./data/api/client/httpErrors"
import { BRAND_TEXT_LUMINANCE_THRESHOLD, createBrandScale } from "./theme/brandScale"
import { designTokens, designVariables } from "./theme/designTokens"

const theme = createTheme({
  ...designTokens,
  colors: { brand: createBrandScale(BRAND.primaryColor) },
  primaryColor: "brand",
  primaryShade: { light: 6, dark: 4 },
  autoContrast: true,
  luminanceThreshold: BRAND_TEXT_LUMINANCE_THRESHOLD,
  focusRing: "auto",
  respectReducedMotion: true
})
const logger = createLogger("query")
/** 当前执行上下文共享同一 QueryClient，供组件、loader 与命令式读取复用。 */
export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: retryHttpQuery }, mutations: { retry: false } },
  queryCache: new QueryCache({
    onError: (error) => {
      logger.error("query_failed", { component: "tanstack-query", error })
      reportHttpError(error)
    }
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      logger.error("mutation_failed", { component: "tanstack-query", error })
      reportHttpError(error)
    }
  })
})

/** 说明 Providers 的稳定结构与职责边界。 */
export function Providers({ children }: PropsWithChildren) {
  return (
    <MantineProvider
      theme={theme}
      cssVariablesResolver={designVariables}
      defaultColorScheme="auto"
      colorSchemeManager={colorSchemeManager}
    >
      <QueryClientProvider client={queryClient}>
        <HttpFeedback />
        {children}
      </QueryClientProvider>
    </MantineProvider>
  )
}
