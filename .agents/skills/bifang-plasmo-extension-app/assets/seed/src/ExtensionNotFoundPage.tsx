import { Anchor, Paper, Stack, Text, Title } from "@mantine/core"
import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"

/** 为当前 Extension 入口提供本地化的未知路由恢复。 */
export function ExtensionNotFoundPage() {
  const { t } = useTranslation()
  return (
    <main className="options-shell">
      <Paper radius="lg" p="lg" withBorder>
        <Stack gap="md">
          <Title order={1}>{t("notFoundTitle")}</Title>
          <Text c="dimmed">{t("notFoundDescription")}</Text>
          <Anchor component={Link} to="/">
            {t("backHome")}
          </Anchor>
        </Stack>
      </Paper>
    </main>
  )
}
