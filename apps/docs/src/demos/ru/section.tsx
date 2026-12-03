import { Button, Section, Stack } from "@stele-ui/ui";

export default function SectionDemo() {
  return (
    <Stack gap="none">
      <Section
        id="ustanovka"
        spacing="sm"
        title="Установка"
        description="Ставится одной командой и не требует настройки."
        actions={
          <Button size="sm" variant="ghost">
            Копировать
          </Button>
        }
      >
        <p class="text-sm text-muted-foreground">
          Якорь <span class="mono">#ustanovka</span> помнит про липкую шапку 56px:
          заголовок не уезжает под неё.
        </p>
      </Section>

      <Section
        id="ispolzovanie"
        spacing="sm"
        title="Использование"
        description="Заголовок, описание, действия и содержимое — шапка собирается из того, что передали."
      >
        <p class="text-sm text-muted-foreground">
          Отступы секции — ступени <span class="mono">none / sm / md / lg</span>, они
          совпадают с шагом раскладки страницы.
        </p>
      </Section>
    </Stack>
  );
}
