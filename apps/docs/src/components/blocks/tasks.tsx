import { createMemo, createSignal, For, Match, Show, Switch } from "solid-js";
import { ChevronLeft, ChevronRight } from "lucide-solid";
import { Badge, Button, Calendar, Checkbox, CheckboxControl, CheckboxIndicator, CheckboxLabel } from "@stele-ui/ui";
import type { Locale } from "../../lib/i18n";
import { BlockHeader } from "./block-header";

const tasks = [
  { id: 1, date: "2026-09-28", time: "09:30", title: { ru: "Согласовать план запуска", canonical: "Approve the launch plan", en: "Approve the launch plan" }, project: "Relay", done: true },
  { id: 2, date: "2026-09-28", time: "11:00", title: { ru: "Проверить экраны регистрации", canonical: "Review sign-up screens", en: "Review sign-up screens" }, project: "Fieldnote", done: false },
  { id: 3, date: "2026-09-28", time: "14:30", title: { ru: "Обновить список задач поддержки", canonical: "Update the support backlog", en: "Update the support backlog" }, project: "Postline", done: false },
  { id: 4, date: "2026-09-29", time: "10:00", title: { ru: "Проверить демо развёртывания", canonical: "Review the deployment demo", en: "Review the deployment demo" }, project: "Relay", done: false },
  { id: 5, date: "2026-09-30", time: "15:00", title: { ru: "Подвести итоги месяца", canonical: "Review the month’s results", en: "Review the month’s results" }, project: "Fieldnote", done: false },
];

const weekdayOffset = (date: Date) => (date.getUTCDay() + 6) % 7;

function shiftDate(date: string, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function TasksBlock(props: { locale: Locale; layout: string }) {
  const isRussian = props.locale === "ru";
  const formatLocale = isRussian ? "ru-RU" : "en-US";
  const [day, setDay] = createSignal("2026-09-28");
  const [completed, setCompleted] = createSignal<Record<number, boolean>>({});
  const schedule = createMemo(() => tasks.filter((task) => task.date === day()));
  const isDone = (task: typeof tasks[number]) => completed()[task.id] ?? task.done;
  const doneTasks = () => schedule().filter(isDone);
  const openTasks = () => schedule().filter((task) => !isDone(task));
  const formatter = new Intl.DateTimeFormat(formatLocale, {
    weekday: "long", day: "numeric", month: "long", timeZone: "UTC",
  });
  const weekLabel = new Intl.DateTimeFormat(formatLocale, { day: "numeric", month: "short", timeZone: "UTC" });
  const weekday = new Intl.DateTimeFormat(formatLocale, { weekday: "short", timeZone: "UTC" });
  const weekStart = () => shiftDate(day(), -weekdayOffset(new Date(day())));
  const week = createMemo(() => Array.from({ length: 7 }, (_, index) => shiftDate(weekStart(), index)));

  const calendar = () => (
    <div class="min-w-0">
      <h3 class="mb-2 text-lg font-bold">{isRussian ? "Календарь" : "Calendar"}</h3>
      <Calendar
        class="w-full max-w-80"
        value={day()}
        onValueChange={(date) => setDay(date.toString())}
        weekStartsOn="mon"
        locale={formatLocale}
        labels={isRussian ? { previousMonth: "Предыдущий месяц", nextMonth: "Следующий месяц", month: "Месяц", year: "Год" } : { previousMonth: "Previous month", nextMonth: "Next month", month: "Month", year: "Year" }}
      />
    </div>
  );

  const setTaskDone = (id: number, checked: boolean) => {
    setCompleted((old) => ({ ...old, [id]: checked }));
    // On the board, the task moves to another column with a focus.
    if (props.layout === "board") {
      queueMicrotask(() => document.getElementById(`dayplan-task-${id}`)?.focus());
    }
  };

  const taskList = (items: () => typeof tasks, empty: string) => (
    <Show when={items().length} fallback={
      <p class="rounded-md border border-border bg-card p-4 text-sm text-muted-foreground" role="status">{empty}</p>
    }>
      <ul class="divide-y divide-border rounded-md border border-border bg-card">
        <For each={items()}>
          {(task) => (
            <li class="flex flex-wrap items-center gap-2 px-3 py-4 sm:px-4">
              <Checkbox
                id={`dayplan-task-${task.id}`}
                class="min-w-0 flex-1 items-center"
                checked={isDone(task)}
                onChange={(checked) => setTaskDone(task.id, checked)}
              >
                <CheckboxControl
                  class="shrink-0"
                  onKeyDown={(event) => {
                    // Kobalte is already switching the flag to Space. A hard click would repeat the switch.
                    if (event.key === " ") event.preventDefault();
                  }}
                >
                  <CheckboxIndicator />
                </CheckboxControl>
                <CheckboxLabel class={isDone(task) ? "min-h-control-xs text-muted-foreground line-through" : "min-h-control-xs"}>
                  {task.title[props.locale]}
                </CheckboxLabel>
              </Checkbox>
              <div class="flex flex-wrap items-center gap-2 ps-1">
                <Badge variant="secondary">{task.project}</Badge>
                <time class="mono text-sm text-muted-foreground" dateTime={`${task.date}T${task.time}`}>{task.time}</time>
              </div>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );

  const weekPicker = () => (
    <section aria-labelledby="dayplan-week" class="min-w-0 rounded-md border border-border bg-card p-3 sm:p-4">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 id="dayplan-week" class="text-lg font-bold">
          {weekLabel.formatRange(new Date(weekStart()), new Date(shiftDate(weekStart(), 6)))}
        </h3>
        <div class="flex gap-2">
          <Button size="icon" aria-label={isRussian ? "Предыдущая неделя" : "Previous week"} onClick={() => setDay(shiftDate(day(), -7))}>
            <ChevronLeft class="size-4" aria-hidden="true" />
          </Button>
          <Button size="icon" aria-label={isRussian ? "Следующая неделя" : "Next week"} onClick={() => setDay(shiftDate(day(), 7))}>
            <ChevronRight class="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div class="grid grid-cols-4 gap-1 sm:grid-cols-7">
        <For each={week()}>
          {(date) => (
            <Button
              variant={date === day() ? "primary" : "outline"}
              class="min-h-16 min-w-0 flex-col gap-1 px-1 py-2"
              aria-pressed={date === day()}
              aria-label={formatter.format(new Date(date))}
              onClick={() => setDay(date)}
            >
              <span class="font-normal first-letter:uppercase">{weekday.format(new Date(date))}</span>
              <span class="mono text-lg">{new Date(date).getUTCDate()}</span>
            </Button>
          )}
        </For>
      </div>
    </section>
  );

  const agenda = (board = false) => (
    <section aria-labelledby="dayplan-agenda" class="min-w-0">
      <div class="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="dayplan-agenda" class="text-lg font-bold first-letter:uppercase">{formatter.format(new Date(day()))}</h3>
        <span class="text-sm text-muted-foreground" aria-live="polite">
          {isRussian ? `Выполнено ${doneTasks().length} из ${schedule().length}` : `${doneTasks().length} of ${schedule().length} done`}
        </span>
      </div>
      <Show
        when={board}
        fallback={taskList(schedule, isRussian ? "На этот день задач нет." : "No tasks scheduled for this day.")}
      >
        <div class="grid gap-3 lg:grid-cols-2">
          <section class="min-w-0 rounded-md border border-border bg-muted p-2.5">
            <h4 class="mb-2 font-semibold">{isRussian ? "К выполнению" : "To do"}</h4>
            {taskList(openTasks, isRussian ? "Открытых задач нет." : "No open tasks.")}
          </section>
          <section class="min-w-0 rounded-md border border-border bg-muted p-2.5">
            <h4 class="mb-2 font-semibold">{isRussian ? "Готово" : "Done"}</h4>
            {taskList(doneTasks, isRussian ? "Завершённых задач нет." : "No completed tasks.")}
          </section>
        </div>
      </Show>
    </section>
  );

  return (
    <>
      <BlockHeader brand="Dayplan" section={isRussian ? "Задачи команды" : "Team tasks"} />
      <div class="min-w-0 bg-background p-3 sm:p-5 lg:p-6">
        <Switch>
          <Match when={props.layout === "week"}>
            <div class="grid gap-4">
              {weekPicker()}
              {agenda()}
            </div>
          </Match>
          <Match when={props.layout === "board"}>
            <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] lg:gap-6">
              {agenda(true)}
              {calendar()}
            </div>
          </Match>
          <Match when={props.layout === "month"}>
            <div class="grid gap-4 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-6">
              {calendar()}
              {agenda()}
            </div>
          </Match>
        </Switch>
      </div>
    </>
  );
}
