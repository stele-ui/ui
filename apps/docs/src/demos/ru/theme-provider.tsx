import { createSignal, Show } from "solid-js";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Stack,
  ThemeProvider,
  ThemeToggle,
  useTheme,
} from "@stele-ui/ui";

/** Что видит контекст: выбор пользователя и фактически применённую тему. */
function ThemeReadout() {
  const theme = useTheme();
  return (
    <p class="text-sm text-muted-foreground">
      Выбор: <span class="mono text-foreground">{theme.theme()}</span> · применено:{" "}
      <span class="mono text-foreground">{theme.resolvedTheme()}</span>
    </p>
  );
}

/* Состояние внутри провайдера: смена темы не должна его терять — дерево не
   пересобирается, меняется только класс `.dark` на `<html>`. */
function StateProbe() {
  const [note, setNote] = createSignal("");

  return (
    <Stack gap="sm">
      <Input
        value={note()}
        onInput={(event) => setNote(event.currentTarget.value)}
        placeholder="Наберите что-нибудь и переключите тему"
        aria-label="Черновик заметки"
      />
      <Show when={note()}>
        <p class="text-sm text-muted-foreground">
          Черновик на месте: <span class="mono text-foreground">{note()}</span>
        </p>
      </Show>
    </Stack>
  );
}

export default function ThemeProviderDemo() {
  return (
    <ThemeProvider defaultTheme="system">
      <Stack gap="lg" class="max-w-[560px]">
        <Stack direction="horizontal" gap="md" align="center" wrap>
          <ThemeToggle />
          <ThemeReadout />
        </Stack>

        <StateProbe />

        <Card variant="bordered">
          <CardHeader>
            <CardTitle>Как это работает</CardTitle>
          </CardHeader>
          <CardContent>
            <ul class="flex list-none flex-col gap-2 p-0 text-sm text-muted-foreground">
              <li>Класс .dark на html ставит инлайн-скрипт — до первой отрисовки.</li>
              <li>Без сохранённого выбора тему задаёт prefers-color-scheme.</li>
              <li>Выбор пользователя лежит в localStorage под ключом stele-theme.</li>
              <li>meta[name="theme-color"] читает вычисленный --background, а не hex.</li>
            </ul>
          </CardContent>
        </Card>

        <p class="text-sm text-muted-foreground">
          Переключатель меняет только класс <span class="mono">.dark</span>: разметка не
          пересобирается, поэтому набранный текст и открытые слои остаются на месте.
        </p>
      </Stack>
    </ThemeProvider>
  );
}
