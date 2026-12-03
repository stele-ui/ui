import { Button, PageHeader, Stack } from "@stele-ui/ui";

export default function PageHeaderDemo() {
  return (
    <Stack gap="lg">
      <PageHeader
        title="Кнопка"
        description="Шесть вариантов, четыре размера и одно кольцо фокуса на весь кит."
        breadcrumbs={[
          { label: "Компоненты", href: "/docs/components" },
          { label: "Формы", href: "/docs/components?group=forms" },
          { label: "Кнопка" },
        ]}
        actions={
          <>
            <Button variant="ghost" size="sm">
              Исходник
            </Button>
            <Button variant="primary" size="sm">
              Скопировать
            </Button>
          </>
        }
      />

      {/* Длинный заголовок переносится, а не выдавливает действия: на узком
          экране шапка складывается в колонку. */}
      <PageHeader
        title="Переключатель темы и направления письма"
        description="Крошки и действия необязательны — шапка соберётся из того, что передали."
        breadcrumbs={[{ label: "Компоненты", href: "/docs/components" }, { label: "ThemeProvider" }]}
        actions={
          <Button variant="ghost" size="sm">
            Обсудить
          </Button>
        }
      />
    </Stack>
  );
}
