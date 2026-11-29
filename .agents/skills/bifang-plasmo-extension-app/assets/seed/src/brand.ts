/** 保存从项目事实派生的品牌与本地化身份。 */
export const BRAND = {
  name: "Bifang Seed Name",
  id: "bifang_seed_id",
  description: "Bifang Seed Description",
  primaryColor: "#5B5BD6",
  identity: {
    en: {
      projectName: "Bifang Seed English",
      projectDescription: "Bifang Seed English Description"
    },
    zh: {
      projectName: "Bifang Seed Chinese",
      projectDescription: "Bifang Seed Chinese Description"
    }
  }
} as const
