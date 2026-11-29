import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import { initialApplicationLanguage, initializeLanguage } from "./i18n/language"
import { BRAND } from "./brand"

void i18n.use(initReactI18next).init({
  fallbackLng: "en",
  lng: initialApplicationLanguage(),
  interpolation: { escapeValue: false },
  resources: {
    en: {
      translation: {
        ...BRAND.identity.en,
        ...{
          httpAuthenticationTitle: "Authentication required",
          httpAuthenticationDescription:
            "Your session is unavailable. Authentication is required to continue this operation.",
          httpForbiddenTitle: "Access denied",
          httpForbiddenDescription:
            "You do not have permission to access this resource. Your session has been kept.",
          httpNetworkTitle: "Connection unavailable",
          httpNetworkDescription: "Check your connection before continuing.",
          httpTimeoutTitle: "Request timed out",
          httpTimeoutDescription:
            "The request took too long. Check the result of this action before continuing.",
          httpRateLimitTitle: "Too many requests",
          httpRateLimitDescription: "Wait before continuing.",
          httpServerTitle: "Service unavailable",
          httpServerDescription:
            "The service could not complete this request. Check the result of this action before continuing.",
          httpRequestTitle: "Request could not complete",
          httpRequestDescription: "Check this action's input and permissions before continuing.",
          httpCancelledTitle: "Request cancelled",
          httpCancelledDescription: "This operation has stopped.",
          httpSupersededTitle: "Session changed",
          httpSupersededDescription:
            "This request used an earlier session. Reload this page with the current session.",
          httpAuthenticate: "Authenticate",
          httpDismiss: "Dismiss error",
          routeLoading: "Loading page…",
          routeErrorTitle: "Unable to open this page",
          routeErrorDescription: "Please retry the page or return home.",
          routeRetry: "Retry page",
          backHome: "Back to home"
        },
        notFoundTitle: "Page not found",
        notFoundDescription: "The requested page does not exist.",
        backHome: "Back to home",
        buildVersion: "Build version: {{version}}",
        colorSchemeLabel: "Appearance",
        colorSchemeAuto: "System",
        colorSchemeLight: "Light",
        colorSchemeDark: "Dark",
        paginationNavigation: "Pagination",
        paginationPage: "Page {{page}}",
        paginationPrevious: "Previous page",
        paginationNext: "Next page",
        paginationPageSize: "Items per page",
        unexpectedError: "The extension surface could not start. Please reopen it."
      }
    },
    zh: {
      translation: {
        ...BRAND.identity.zh,
        ...{
          httpAuthenticationTitle: "需要重新认证",
          httpAuthenticationDescription: "当前会话不可用，需要重新认证才能继续本次操作。",
          httpForbiddenTitle: "没有访问权限",
          httpForbiddenDescription: "你没有访问此资源的权限，当前会话已保留。",
          httpNetworkTitle: "连接暂时不可用",
          httpNetworkDescription: "请检查网络连接，再继续。",
          httpTimeoutTitle: "请求超时",
          httpTimeoutDescription: "请求等待时间过长，请先确认本次操作的结果。",
          httpRateLimitTitle: "请求过于频繁",
          httpRateLimitDescription: "请等待一段时间后再继续。",
          httpServerTitle: "服务暂时不可用",
          httpServerDescription: "服务未能完成请求，请先确认本次操作的结果。",
          httpRequestTitle: "请求未能完成",
          httpRequestDescription: "请检查此操作的输入和权限，再继续。",
          httpCancelledTitle: "请求已取消",
          httpCancelledDescription: "本次操作已停止。",
          httpSupersededTitle: "会话状态已更新",
          httpSupersededDescription: "此请求使用了旧会话，请用当前会话重新加载页面。",
          httpAuthenticate: "重新认证",
          httpDismiss: "关闭错误提示",
          routeLoading: "正在加载页面…",
          routeErrorTitle: "页面暂时无法打开",
          routeErrorDescription: "请重试加载页面，或返回首页。",
          routeRetry: "重新加载页面",
          backHome: "返回首页"
        },
        notFoundTitle: "页面不存在",
        notFoundDescription: "你访问的页面不存在。",
        backHome: "返回首页",
        buildVersion: "构建版本：{{version}}",
        colorSchemeLabel: "外观",
        colorSchemeAuto: "跟随系统",
        colorSchemeLight: "亮色",
        colorSchemeDark: "暗色",
        paginationNavigation: "分页",
        paginationPage: "第 {{page}} 页",
        paginationPrevious: "上一页",
        paginationNext: "下一页",
        paginationPageSize: "每页条数",
        unexpectedError: "扩展页面无法启动，请重新打开。"
      }
    }
  }
})

initializeLanguage(i18n)

export default i18n
