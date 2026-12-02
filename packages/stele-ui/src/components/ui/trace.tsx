import {
  createSignal,
  createUniqueId,
  Match,
  Show,
  splitProps,
  Switch,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { ChevronRight, CircleAlert, CircleCheck, LoaderCircle } from "lucide-solid";
import { cn } from "../../lib/cn";

/** Состояние шага рассуждения или вызова инструмента. */
export type TraceStatus = "running" | "done" | "error";

const STATUS_LABELS: Record<TraceStatus, string> = {
  running: "выполняется",
  done: "готово",
  error: "ошибка",
};

/** Склонение существительного: 1 секунда, 2 секунды, 5 секунд. */
function plural(count: number, forms: readonly [string, string, string]): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return forms[2];
  if (mod10 === 1) return forms[0];
  if (mod10 >= 2 && mod10 <= 4) return forms[1];
  return forms[2];
}

/** Длительность в человеческом виде: «12 секунд», «1 мин 5 с». */
export function formatDuration(ms: number): string {
  if (ms > 0 && ms < 1000) return "< 1 с";
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} ${plural(seconds, ["секунда", "секунды", "секунд"])}`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (rest === 0) return `${minutes} ${plural(minutes, ["минута", "минуты", "минут"])}`;
  return `${minutes} мин ${rest} с`;
}

/** Статус шага: форма иконки различает состояния, цвет — только помогает. */
function TraceStatusIcon(props: { status: TraceStatus }) {
  return (
    <Switch
      fallback={<CircleCheck class="size-4 shrink-0 text-success" aria-hidden="true" />}
    >
      <Match when={props.status === "running"}>
        <LoaderCircle
          class="size-4 shrink-0 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
      </Match>
      <Match when={props.status === "error"}>
        <CircleAlert class="size-4 shrink-0 text-danger" aria-hidden="true" />
      </Match>
    </Switch>
  );
}

export type TraceProps = ComponentProps<"div"> & {
  /** Итоговая строка. Без неё собирается из `duration`. */
  summary?: string;
  /** Сколько миллисекунд шли рассуждения — для строки «Размышлял N секунд». */
  duration?: number;
  /** Развёрнут ли список шагов при первом рендере. */
  defaultOpen?: boolean;
  /** Управляемое состояние раскрытия. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Шаги ещё выполняются: контейнер помечается `aria-busy`. */
  busy?: boolean;
  class?: string;
};

/**
 * Ход рассуждений модели: сворачиваемый список шагов с длительностью и
 * статусом и итоговая строка «Размышлял N секунд».
 *
 * @example
 * ```tsx
 * <Trace duration={12_400} busy={running} defaultOpen>
 *   <TraceStep title="Ищу в документации" status="done" duration={900} />
 *   <TraceStep title="Читаю файлы" status="running" details={<p>src/index.ts</p>} />
 * </Trace>
 * ```
 */
export function Trace(props: TraceProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "summary",
    "duration",
    "defaultOpen",
    "open",
    "onOpenChange",
    "busy",
    "children",
  ]);

  const [uncontrolled, setUncontrolled] = createSignal(local.defaultOpen ?? false);
  const contentId = createUniqueId();

  const isOpen = () => local.open ?? uncontrolled();
  const summary = () =>
    local.summary ??
    (local.duration === undefined ? "Ход рассуждений" : `Размышлял ${formatDuration(local.duration)}`);

  const toggle = () => {
    const next = !isOpen();
    if (local.open === undefined) setUncontrolled(next);
    local.onOpenChange?.(next);
  };

  return (
    <div
      data-slot="trace"
      data-state={isOpen() ? "open" : "closed"}
      aria-busy={local.busy ? "true" : undefined}
      class={cn("w-full rounded-md border border-border bg-card text-sm", local.class)}
      {...rest}
    >
      <button
        data-slot="trace-trigger"
        type="button"
        aria-expanded={isOpen()}
        aria-controls={contentId}
        onClick={toggle}
        class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left transition-colors duration-fast ease-out hover:bg-surface"
      >
        <ChevronRight
          class={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-slow ease-out",
            isOpen() && "rotate-90",
          )}
          aria-hidden="true"
        />
        <span class="flex-1 truncate">{summary()}</span>
        <Show when={local.busy}>
          <LoaderCircle class="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden="true" />
        </Show>
      </button>

      <Show when={isOpen()}>
        <div id={contentId} data-slot="trace-content" class="border-t border-border px-3 py-2">
          <ol data-slot="trace-steps" class="flex flex-col gap-2">
            {local.children}
          </ol>
        </div>
      </Show>
    </div>
  );
}

export type TraceStepProps = Omit<ComponentProps<"li">, "title"> & {
  /** Что делала модель: «Ищу в документации». */
  title: string;
  status?: TraceStatus;
  /** Длительность шага в миллисекундах. */
  duration?: number;
  /** Подробности шага: аргументы вызова, найденные файлы, ошибка. */
  details?: JSX.Element;
  /** Раскрыть подробности сразу. */
  defaultOpen?: boolean;
  /** Управляемое состояние раскрытия подробностей шага. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
};

/**
 * Шаг рассуждения. Переключатель появляется только тогда, когда есть что
 * раскрывать: кнопка без действия сбивает и мышь, и скринридер.
 */
export function TraceStep(props: TraceStepProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "title",
    "status",
    "duration",
    "details",
    "defaultOpen",
    "open",
    "onOpenChange",
  ]);

  const [uncontrolled, setUncontrolled] = createSignal(local.defaultOpen ?? false);
  const detailsId = createUniqueId();

  const open = () => local.open ?? uncontrolled();
  const status = (): TraceStatus => local.status ?? "done";
  const hasDetails = () => local.details !== undefined && local.details !== null;

  const toggle = () => {
    const next = !open();
    if (local.open === undefined) setUncontrolled(next);
    local.onOpenChange?.(next);
  };

  const row = () => (
    <>
      <TraceStatusIcon status={status()} />
      {/* Длинное название шага обрезается, поэтому полный текст живёт в подсказке. */}
      <span class="min-w-0 flex-1 truncate" title={local.title}>
        {local.title}
      </span>
      <span class="sr-only">{STATUS_LABELS[status()]}</span>
      <Show when={local.duration !== undefined}>
        <span class="mono shrink-0 text-muted-foreground">
          {formatDuration(local.duration ?? 0)}
        </span>
      </Show>
    </>
  );

  return (
    <li
      data-slot="trace-step"
      data-status={status()}
      data-state={hasDetails() ? (open() ? "open" : "closed") : undefined}
      class={cn("flex flex-col gap-1", local.class)}
      {...rest}
    >
      <Show
        when={hasDetails()}
        fallback={
          <div data-slot="trace-step-row" class="flex items-center gap-2">
            {row()}
          </div>
        }
      >
        <button
          data-slot="trace-step-trigger"
          type="button"
          aria-expanded={open()}
          aria-controls={detailsId}
          onClick={toggle}
          // Отступ по горизонтали тот же, что у строки без подробностей:
          // в одном списке не должно быть двух разных левых границ.
          class="flex w-full items-center gap-2 rounded-xs py-0.5 text-left transition-colors duration-fast ease-out hover:bg-surface"
        >
          {row()}
          <ChevronRight
            class={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-fast ease-out",
              open() && "rotate-90",
            )}
            aria-hidden="true"
          />
        </button>

        <Show when={open()}>
          <div
            id={detailsId}
            data-slot="trace-step-details"
            class="border-l border-border pl-3 text-muted-foreground"
          >
            {local.details}
          </div>
        </Show>
      </Show>
    </li>
  );
}
