import { createSignal, Show } from "solid-js";
import { Button, Trace, TraceStep } from "@stele-ui/ui";

export default function TraceDemo() {
  const [running, setRunning] = createSignal(false);

  return (
    <div class="flex w-full max-w-xl flex-col gap-4">
      <Trace defaultOpen busy={running()} duration={running() ? 4_200 : 12_400}>
        <TraceStep title="Ищу в документации" status="done" duration={900} />
        <TraceStep
          title="Читаю src/index.ts"
          status="done"
          duration={2_400}
          details={<p class="mono">Экспорт ThemeProvider найден: строка 41</p>}
        />
        <TraceStep
          title="Запускаю тесты"
          status={running() ? "running" : "error"}
          duration={running() ? undefined : 6_100}
          details={<p class="mono">FAIL questionnaire.test.tsx — не найдена кнопка «Отправить»</p>}
        />
        <TraceStep
          title="Сверяю длинное название шага с обрезкой, чтобы строка не разъехалась"
          status="done"
          duration={1_100}
          details={<p>Полное название видно в подсказке при наведении.</p>}
        />
        <TraceStep
          title="Разбираю подзадачу"
          status="done"
          duration={3_400}
          defaultOpen
          details={
            // Вложенный ход рассуждений: у подзадачи свои шаги и свой итог.
            <Trace defaultOpen summary="Внутри подзадачи">
              <TraceStep title="Сравниваю два подхода" status="done" duration={1_200} />
              <TraceStep title="Пишу вывод" status="running" />
            </Trace>
          }
        />
      </Trace>

      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => setRunning((value) => !value)}>
          {running() ? "Завершить с ошибкой" : "Запустить заново"}
        </Button>
        <span class="text-sm text-muted-foreground">
          Пока шаги идут, у контейнера <code class="mono">aria-busy</code>, а вместо галочки
          крутится иконка.
        </span>
      </div>

      {/* Свёрнутый итог: шаги скрыты, остаётся одна строка с длительностью. */}
      <Trace duration={65_000}>
        <TraceStep title="Собираю контекст" status="done" duration={3_200} />
        <TraceStep title="Формулирую ответ" status="done" duration={1_400} />
      </Trace>

      <Show when={!running()}>
        <p class="text-sm text-muted-foreground">
          Ошибка шага читается иконкой и скрытой подписью «ошибка» — цвет здесь только помогает.
        </p>
      </Show>
    </div>
  );
}
