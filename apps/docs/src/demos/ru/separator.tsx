import { Separator, Stack } from "@stele-ui/ui";

export default function SeparatorDemo() {
  return (
    <Stack gap="lg" class="max-w-[560px]">
      <Stack gap="sm">
        <p class="text-sm text-foreground">Горизонтальный</p>
        <Separator />
        <p class="text-sm text-muted-foreground">
          Разделяет блоки и объявляется скринридеру как <span class="mono">separator</span>.
        </p>
      </Stack>

      {/* `self-center` обязателен там, где задана своя высота: по умолчанию
          вертикальный разделитель растянут по строке (`self-stretch`). */}
      <Stack direction="horizontal" gap="md" align="center">
        <span class="text-sm text-foreground">Компоненты</span>
        <Separator orientation="vertical" class="h-4 self-center" />
        <span class="text-sm text-foreground">Токены</span>
        <Separator orientation="vertical" class="h-4 self-center" />
        <span class="text-sm text-muted-foreground">Доступность</span>
      </Stack>

      <Stack gap="sm">
        <p class="text-sm text-foreground">Декоративный</p>
        <Separator decorative />
        <p class="text-sm text-muted-foreground">
          Линия без смысла для скринридера — <span class="mono">role="none"</span>.
        </p>
      </Stack>
    </Stack>
  );
}
