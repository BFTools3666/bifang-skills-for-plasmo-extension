import { expect, test } from "vitest"
import { createAppConfig } from "./environment.schema"
/** 本地模式在三环境均不联网，正式环境仍保持日志和超时校验。 */
test("local profiles accept empty APIs and reject remote addresses", () => {
  for (const appEnv of ["development", "test", "release"]) {
    const input = { appEnv, apiBaseUrl: "", logLevel: "warn", requestTimeoutMs: "10000" }
    expect(createAppConfig(input).apiBaseUrl).toBe("")
    expect(() => createAppConfig({ ...input, apiBaseUrl: "https://api.example.invalid" })).toThrow()
    expect(() => createAppConfig({ ...input, requestTimeoutMs: "0" })).toThrow()
  }
  expect(() =>
    createAppConfig({
      appEnv: "release",
      apiBaseUrl: "",
      logLevel: "debug",
      requestTimeoutMs: "10000"
    })
  ).toThrow()
})
