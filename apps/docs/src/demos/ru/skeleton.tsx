import { For, Show, createSignal } from "solid-js";
import { Button, Skeleton } from "@stele-ui/ui";

/** Тот же контент, что рисует заглушка: по одной строке на строку скелетона. */
const REPORT_LINES = [
  "Собрано 1 284 сборки.",
  "Среднее время — 42 секунды.",
  "Падений за ночь не было.",
];

export default function SkeletonDemo() {
  const [loaded, setLoaded] = createSignal(false);

  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      {/* Главная проверка скелетона: подмена заглушки контентом не двигает
          вёрстку. Высота строки скелетона равна строке текста 14px/20px. */}
      <div class="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setLoaded((current) => !current)}>
          {loaded() ? "Показать заглушку" : "Показать контент"}
        </Button>
        <span class="text-sm text-muted-foreground">Высота блока не меняется</span>
      </div>

      <div class="flex items-start gap-3 rounded-md border border-border bg-card p-4">
        <Show when={loaded()} fallback={<Skeleton variant="circle" />}>
          <span class="size-10 shrink-0 rounded-full border border-border bg-muted" />
        </Show>

        <div class="min-w-0 flex-1">
          <Show
            when={loaded()}
            fallback={
              <>
                <Skeleton variant="text" />
                <Skeleton variant="text" lines={3} />
              </>
            }
          >
            <p class="m-0 text-sm font-bold tracking-[0.02em]">Отчёт за ноябрь</p>
            <For each={REPORT_LINES}>
              {(line) => <p class="m-0 text-sm text-muted-foreground">{line}</p>}
            </For>
          </Show>
        </div>
      </div>

      {/* Блок под медиа и одна короткая строка подписи. */}
      <div class="flex flex-col gap-3">
        <Skeleton variant="block" class="h-32" />
        <Skeleton variant="text" class="w-1/2" />
      </div>

      {/* Столбик строк без обёртки: так выглядит список или таблица в загрузке. */}
      <div class="flex flex-col gap-2">
        <Skeleton variant="text" />
        <Skeleton variant="text" />
      </div>
    </div>
  );
}
