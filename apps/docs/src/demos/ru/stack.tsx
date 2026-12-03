import { Button, Card, CardContent, CardHeader, CardTitle, Stack } from "@stele-ui/ui";

export default function StackDemo() {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <p class="label-mono">vertical · gap=sm</p>
        <p class="text-sm text-foreground">Заголовок блока</p>
        <p class="text-sm text-muted-foreground">Описание под заголовком.</p>
      </Stack>

      {/* Базовая линия держит строку с разным кеглем: число и подпись стоят
          на одной линии, хотя их размеры разные. */}
      <Stack direction="horizontal" gap="sm" align="baseline">
        <span class="text-xl font-bold text-foreground">1 284</span>
        <span class="text-sm text-muted-foreground">запроса за сутки</span>
        <span class="label-mono ms-auto">align=baseline</span>
      </Stack>

      <Stack direction="horizontal" gap="sm" align="center" justify="between">
        <span class="text-sm text-muted-foreground">Строка с действиями</span>
        <Stack direction="horizontal" gap="xs" align="center">
          <Button variant="ghost" size="sm">
            Отмена
          </Button>
          <Button variant="primary" size="sm">
            Сохранить
          </Button>
        </Stack>
      </Stack>

      <Stack direction="horizontal" gap="md" wrap>
        <Card variant="bordered" class="w-40">
          <CardHeader>
            <CardTitle>Первый</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground">Переносится по строке.</p>
          </CardContent>
        </Card>
        <Card variant="bordered" class="w-40">
          <CardHeader>
            <CardTitle>Второй</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground">Держит шаг gap=md.</p>
          </CardContent>
        </Card>
        <Card variant="bordered" class="w-40">
          <CardHeader>
            <CardTitle>Третий</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground">На узком экране — ниже.</p>
          </CardContent>
        </Card>
      </Stack>
    </Stack>
  );
}
